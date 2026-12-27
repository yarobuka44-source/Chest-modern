import {cancelPlayer,emptyQueue,enqueuePlayer,readTicket,type MatchMode,type QueueState} from '../src/online/matchmaking-core';
interface Env{MATCHMAKER:DurableObjectNamespace}
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,POST,DELETE,OPTIONS','Access-Control-Allow-Headers':'Content-Type','Cache-Control':'no-store'};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,'Content-Type':'application/json; charset=utf-8'}});
export default {async fetch(request:Request,env:Env):Promise<Response>{
 const url=new URL(request.url);if(request.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 if(url.pathname==='/health')return json({ok:true,service:'yaro-chess-matchmaker',version:1});
 if(!['/queue','/status'].includes(url.pathname))return json({error:'Not found'},404);
 const id=env.MATCHMAKER.idFromName('global-queue');return env.MATCHMAKER.get(id).fetch(request);
}};
export class Matchmaker {
 private limits=new Map<string,{start:number;count:number}>();
 constructor(private state:DurableObjectState){}
 private allow(ip:string,path:string,limit:number,now:number){const key=ip+':'+path;const current=this.limits.get(key);if(!current||now-current.start>=60_000){this.limits.set(key,{start:now,count:1});return true}if(current.count>=limit)return false;current.count++;return true}
 async fetch(request:Request):Promise<Response>{return this.state.blockConcurrencyWhile(()=>this.handle(request))}
 private async handle(request:Request):Promise<Response>{
  const url=new URL(request.url),now=Date.now();const ip=request.headers.get('CF-Connecting-IP')??'unknown';const limit=url.pathname==='/queue'?10:url.pathname==='/status'?120:30;if(!this.allow(ip,url.pathname,limit,now))return json({error:'Too many matchmaking requests. Please wait a moment.'},429);let state=await this.state.storage.get<QueueState>('queue')??emptyQueue();
  if(request.method==='POST'&&url.pathname==='/queue'){
   const length=Number(request.headers.get('content-length')??0);if(length>2048)return json({error:'Request too large'},413);
   let body:Record<string,unknown>;try{body=await request.json() as Record<string,unknown>}catch{return json({error:'Invalid JSON'},400)}
   const {ticket,peerId,mode}=body;
   if(typeof ticket!=='string'||!/^[a-f0-9-]{20,64}$/i.test(ticket)||typeof peerId!=='string'||peerId.length<4||peerId.length>128||!/^[A-Za-z0-9._-]+$/.test(peerId)||(mode!=='classic'&&mode!=='battle'))return json({error:'Invalid matchmaking request'},400);
   if(state.waiting.length>=200&&!state.waiting.some(item=>item.ticket===ticket))return json({error:'Matchmaking queue is full'},503);
   state=enqueuePlayer(state,{ticket,peerId,mode:mode as MatchMode,createdAt:now},now);await this.state.storage.put('queue',state);
   return json(state.tickets[ticket]??{state:'waiting',expiresAt:now+120000});
  }
  if(request.method==='GET'&&url.pathname==='/status'){
   const ticket=url.searchParams.get('ticket')??'';if(!/^[a-f0-9-]{20,64}$/i.test(ticket))return json({error:'Invalid ticket'},400);
   const result=readTicket(state,ticket,now);state=result.state;await this.state.storage.put('queue',state);return json(result.result??{state:'expired'});
  }
  if(request.method==='DELETE'&&url.pathname==='/queue'){
   const ticket=url.searchParams.get('ticket')??'';if(!/^[a-f0-9-]{20,64}$/i.test(ticket))return json({error:'Invalid ticket'},400);
   state=cancelPlayer(state,ticket,now);await this.state.storage.put('queue',state);return json({state:'cancelled'});
  }
  return json({error:'Method not allowed'},405);
 }
}
