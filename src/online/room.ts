import { Peer, type DataConnection } from 'peerjs';
import type { BattleModeState } from '../engine/battle';
import type { AbilityState } from '../engine/abilities';
export type RoomMessage={type:'hello';fen:string;pgn:string;styleId:string;mode:'classic'|'battle';battle?:BattleModeState;abilities?:{w:AbilityState;b:AbilityState}}|{type:'move';fen:string;pgn:string;styleId:string;from:string;to:string;promotion?:string;capture:boolean;mode:'classic'|'battle';battle?:BattleModeState;abilities?:{w:AbilityState;b:AbilityState}}|{type:'reset';fen:string;pgn:string;styleId:string;mode:'classic'|'battle';battle?:BattleModeState;abilities?:{w:AbilityState;b:AbilityState}}|{type:'skill';side:'w'|'b'}|{type:'chat';text:string};

const isSidePair=(value:unknown,valid:(item:unknown)=>boolean):value is {w:unknown;b:unknown}=>{
 if(!value||typeof value!=='object')return false;
 const pair=value as Record<string,unknown>;
 return valid(pair.w)&&valid(pair.b);
};
const isBattleState=(value:unknown):value is BattleModeState=>{
 if(!value||typeof value!=='object')return false;
 const v=value as Record<string,unknown>;
 const numberPair=(x:unknown)=>isSidePair(x,n=>typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<=5);
 const booleanPair=(x:unknown)=>isSidePair(x,n=>typeof n==='boolean');
 return typeof v.enabled==='boolean'&&numberPair(v.energy)&&numberPair(v.queenGuard)&&
  booleanPair(v.nextQueenCaptureBonus)&&booleanPair(v.nextQueenMoveBonus)&&
  booleanPair(v.nextOtherMoveBonus)&&booleanPair(v.nextPawnCaptureBonus)&&
  booleanPair(v.guardEnergyBonus)&&booleanPair(v.guardEnergyPaid)&&
  numberPair(v.resolve)&&typeof v.lastSkill==='string'&&v.lastSkill.length<=80;
};
const isAbilities=(value:unknown):boolean=>{
 if(!value||typeof value!=='object')return false;
 const v=value as Record<string,unknown>;
 const valid=(x:unknown):boolean=>{
  if(!x||typeof x!=='object')return false;
  const a=x as Record<string,unknown>;
  return typeof a.charged==='boolean'&&typeof a.uses==='number'&&Number.isInteger(a.uses)&&a.uses>=0&&
   typeof a.lastUsed==='string'&&a.lastUsed.length<=80&&
   (a.piece==='k'||a.piece==='q'||a.piece==='r'||a.piece==='b'||a.piece==='n'||a.piece==='p')&&
   (a.owner===null||a.owner==='w'||a.owner==='b');
 };
 return valid(v.w)&&valid(v.b);
};
const validSnapshot=(v:Record<string,unknown>)=>
 typeof v.fen==='string'&&v.fen.length<=128&&typeof v.pgn==='string'&&v.pgn.length<=20000&&
 typeof v.styleId==='string'&&/^[a-z0-9-]{1,48}$/.test(v.styleId)&&
 (v.mode==='classic'||v.mode==='battle')&&
 isBattleState(v.battle)&&v.battle.enabled===(v.mode==='battle')&&isAbilities(v.abilities);

/** Reject malformed or oversized peer data before it reaches game logic or the DOM. */
export function isRoomMessage(value:unknown):value is RoomMessage{
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 try{const serialized=JSON.stringify(value);if(new TextEncoder().encode(serialized).byteLength>32_768)return false}catch{return false}
 const v=value as Record<string,unknown>;
 if(v.type==='skill')return v.side==='w'||v.side==='b';
 if(v.type==='chat')return typeof v.text==='string'&&v.text.length>0&&v.text.length<=500;
 if(v.type==='hello'||v.type==='reset')return validSnapshot(v);
 if(v.type==='move')return validSnapshot(v)&&
  typeof v.from==='string'&&/^[a-h][1-8]$/.test(v.from)&&
  typeof v.to==='string'&&/^[a-h][1-8]$/.test(v.to)&&
  typeof v.capture==='boolean'&&
  (v.promotion===undefined||['q','r','b','n'].includes(v.promotion as string));
 return false;
};

/** PeerJS invite IDs are opaque, but reject whitespace/control characters and oversized input. */
export function isValidRoomCode(value:unknown):value is string{
 if(typeof value!=='string')return false;
 const code=value.trim();
 return code.length>=1&&code.length<=128&&/^[A-Za-z0-9._-]+$/.test(code);
}

/** Bound incoming message bursts so a peer cannot force repeated UI renders. */
export function createRoomMessageRateLimiter(limit=12,windowMs=10_000){
 const safeLimit=Number.isInteger(limit)&&limit>0?Math.min(limit,100):12;
 const safeWindow=Number.isFinite(windowMs)&&windowMs>0?Math.min(windowMs,60_000):10_000;
 let windowStart:number|null=null,count=0;
 return (now=Date.now()):boolean=>{
  if(!Number.isFinite(now))return false;
  if(windowStart===null||now<windowStart||now-windowStart>=safeWindow){windowStart=now;count=0}
  if(count>=safeLimit)return false;
  count++;
  return true;
 };
}

export function isRoomMessageAllowed(role:'host'|'guest',message:RoomMessage):boolean{return role==='guest'?message.type!=='skill':message.type==='move'||message.type==='skill'||message.type==='chat';}

export class FriendRoom {
 private peer:Peer;
 private connection:DataConnection|null=null;
 private listeners=new Set<(message:RoomMessage)=>void>();
 private stateListeners=new Set<(state:{status:string;code:string})=>void>();
 private opened=false;
 private connectionTimer:ReturnType<typeof setTimeout>|null=null;
 private timedOut=false;
 private clearConnectionTimer(){if(this.connectionTimer){clearTimeout(this.connectionTimer);this.connectionTimer=null}}
 constructor(){this.peer=new Peer();this.peer.on('open',()=>{this.opened=true;this.emitState('ready',this.peer.id)});this.peer.on('error',error=>{const unavailable=error.type==='peer-unavailable';this.clearConnectionTimer();const pending=this.connection;if(pending&&!pending.open){this.connection=null;pending.close()}this.emitState(unavailable?'not-found':'error','')});this.peer.on('connection',conn=>this.attach(conn));}
 onMessage(listener:(message:RoomMessage)=>void){this.listeners.add(listener);return()=>this.listeners.delete(listener);}
 onState(listener:(state:{status:string;code:string})=>void){this.stateListeners.add(listener);listener({status:this.opened?'ready':'connecting',code:this.opened?this.peer.id:''});return()=>this.stateListeners.delete(listener);}
 private emitState(status:string,code:string){for(const fn of this.stateListeners){try{fn({status,code})}catch{}}}
 private attach(conn:DataConnection){if(this.connection&&this.connection!==conn){conn.close();return}this.connection=conn;const allowMessage=createRoomMessageRateLimiter(30,10_000),allowChat=createRoomMessageRateLimiter();conn.on('open',()=>{if(this.connection!==conn)return;this.clearConnectionTimer();this.timedOut=false;this.emitState('connected',this.peer.id)});conn.on('error',()=>{if(this.connection!==conn)return;this.clearConnectionTimer();this.connection=null;conn.close();this.emitState('error','')});conn.on('data',data=>{if(this.connection!==conn||!isRoomMessage(data)||!allowMessage())return;if(data.type==='chat'&&!allowChat())return;for(const fn of this.listeners){try{fn(data)}catch{}}});conn.on('close',()=>{if(this.connection!==conn)return;this.clearConnectionTimer();this.connection=null;if(this.timedOut){this.timedOut=false;return}this.emitState('disconnected','')});}
 createRoom(){if(this.opened)this.emitState('waiting',this.peer.id);else this.peer.on('open',()=>this.emitState('waiting',this.peer.id));}
 joinRoom(peerId:string){if(!isValidRoomCode(peerId))throw new Error('Enter a valid full friend room code.');const target=peerId.trim();this.clearConnectionTimer();this.timedOut=false;const previous=this.connection;this.connection=null;previous?.close();const conn=this.peer.connect(target,{reliable:true});this.attach(conn);this.connectionTimer=setTimeout(()=>{if(this.connection===conn&&!conn.open){this.timedOut=true;this.connection=null;conn.close();this.emitState('timeout','')}},15000);}
 send(message:RoomMessage){if(this.connection?.open)this.connection.send(message);}
 close(){this.clearConnectionTimer();this.timedOut=false;const connection=this.connection;this.connection=null;connection?.close();this.peer.destroy();this.listeners.clear();this.stateListeners.clear();}
}
