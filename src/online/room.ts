import { Peer, type DataConnection } from 'peerjs';
export type RoomMessage={type:'hello';fen:string;mode:'classic'|'battle'}|{type:'move';fen:string;from:string;to:string;promotion?:string;mode:'classic'|'battle'}|{type:'reset';fen:string;mode:'classic'|'battle'}|{type:'chat';text:string};
export class FriendRoom {
 private peer:Peer;
 private connection:DataConnection|null=null;
 private listeners=new Set<(message:RoomMessage)=>void>();
 private stateListeners=new Set<(state:{status:string;code:string})=>void>();
 constructor(){this.peer=new Peer();}
 onMessage(listener:(message:RoomMessage)=>void){this.listeners.add(listener);return()=>this.listeners.delete(listener);}
 onState(listener:(state:{status:string;code:string})=>void){this.stateListeners.add(listener);listener({status:'connecting',code:''});this.peer.on('open',id=>this.emitState('ready',id.slice(-6).toUpperCase()));this.peer.on('error',error=>this.emitState(error.type==='peer-unavailable'?'not-found':'error',''));this.peer.on('connection',conn=>this.attach(conn));}
 private emitState(status:string,code:string){for(const fn of this.stateListeners)fn({status,code});}
 private attach(conn:DataConnection){this.connection=conn;conn.on('open',()=>this.emitState('connected',this.peer.id.slice(-6).toUpperCase()));conn.on('data',data=>{if(data&&typeof data==='object')for(const fn of this.listeners)fn(data as RoomMessage)});conn.on('close',()=>{this.connection=null;this.emitState('disconnected','')});}
 createRoom(fen:string,mode:'classic'|'battle'){this.peer.on('open',()=>{});this.emitState('waiting',this.peer.id.slice(-6).toUpperCase());}
 joinRoom(code:string){const target=code.trim().toLowerCase();if(!target)throw new Error('Enter your friend room code.');const conn=this.peer.connect(target,{reliable:true});this.attach(conn);}
 send(message:RoomMessage){if(this.connection?.open)this.connection.send(message);}
 close(){this.connection?.close();this.peer.destroy();this.listeners.clear();this.stateListeners.clear();}
}
