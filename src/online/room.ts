import { Peer, type DataConnection } from 'peerjs';
import type { BattleModeState } from '../engine/battle';
import type { AbilityState } from '../engine/abilities';
export type RoomMessage={type:'hello';fen:string;pgn:string;styleId:string;mode:'classic'|'battle';battle?:BattleModeState;abilities?:{w:AbilityState;b:AbilityState}}|{type:'move';fen:string;pgn:string;styleId:string;from:string;to:string;promotion?:string;capture:boolean;mode:'classic'|'battle';battle?:BattleModeState;abilities?:{w:AbilityState;b:AbilityState}}|{type:'reset';fen:string;pgn:string;styleId:string;mode:'classic'|'battle';battle?:BattleModeState;abilities?:{w:AbilityState;b:AbilityState}}|{type:'chat';text:string};
export class FriendRoom {
 private peer:Peer;
 private connection:DataConnection|null=null;
 private listeners=new Set<(message:RoomMessage)=>void>();
 private stateListeners=new Set<(state:{status:string;code:string})=>void>();
 private opened=false;
 constructor(){this.peer=new Peer();this.peer.on('open',()=>{this.opened=true;this.emitState('ready',this.peer.id)});this.peer.on('error',error=>this.emitState(error.type==='peer-unavailable'?'not-found':'error',''));this.peer.on('connection',conn=>this.attach(conn));}
 onMessage(listener:(message:RoomMessage)=>void){this.listeners.add(listener);return()=>this.listeners.delete(listener);}
 onState(listener:(state:{status:string;code:string})=>void){this.stateListeners.add(listener);listener({status:this.opened?'ready':'connecting',code:this.opened?this.peer.id:''});return()=>this.stateListeners.delete(listener);}
 private emitState(status:string,code:string){for(const fn of this.stateListeners)fn({status,code});}
 private attach(conn:DataConnection){if(this.connection?.open){conn.close();return}this.connection=conn;conn.on('open',()=>this.emitState('connected',this.peer.id));conn.on('data',data=>{if(data&&typeof data==='object')for(const fn of this.listeners)fn(data as RoomMessage)});conn.on('close',()=>{this.connection=null;this.emitState('disconnected','')});}
 createRoom(){if(this.opened)this.emitState('waiting',this.peer.id);else this.peer.on('open',()=>this.emitState('waiting',this.peer.id));}
 joinRoom(peerId:string){const target=peerId.trim();if(!target)throw new Error('Enter your friend room code.');const conn=this.peer.connect(target,{reliable:true});this.attach(conn);}
 send(message:RoomMessage){if(this.connection?.open)this.connection.send(message);}
 close(){this.connection?.close();this.peer.destroy();this.listeners.clear();this.stateListeners.clear();}
}
