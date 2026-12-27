import {cancelPlayer,emptyQueue,enqueuePlayer,readTicket,type MatchMode,type QueueState} from '../src/online/matchmaking-core';
interface Env{MATCHMAKER:DurableObjectNamespace}
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,POST,DELETE,OPTIONS','Access-Control-Allow-Headers':'Content-Type','Cache-Control':'no-store'};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,'Content-Type':'application/json; charset=utf-8'}});
const MAX_BODY_BYTES=2048;
export async function readBoundedJson(request:Request):Promise<{ok:true;value:unknown}|{ok:false;tooLarge:boolean}>{
 const declared=Number(request.headers.get('content-length')??0);
 if(Number.isFinite(declared)&&declared>MAX_BODY_BYTES)return{ok:false,tooLarge:true};
 const reader=request.body?.getReader();
 if(!reader)return{ok:false,tooLarge:false};
 const chunks:Uint8Array[]=[];let total=0;
 try{
  while(true){
   const part=await reader.read();if(part.done)break;
   total+=part.value.byteLength;
   if(total>MAX_BODY_BYTES){await reader.cancel();return{ok:false,tooLarge:true}}
   chunks.push(part.value);
  }
  const bytes=new Uint8Array(total);let offset=0;
  for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength}
  return{ok:true,value:JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))};
 }catch{return{ok:false,tooLarge:false}}
}
export default {async fetch(request:Request,env:Env):Promise<Response>{
 const url=new URL(request.url);if(request.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 if(url.pathname==='/health')return request.method==='GET'?json({ok:true,service:'yaro-chess-matchmaker',version:1}):json({error:'Method not allowed'},405);
 if(!['/queue','/status'].includes(url.pathname))return json({error:'Not found'},404);
 const id=env.MATCHMAKER.idFromName('global-queue');return env.MATCHMAKER.get(id).fetch(request);
}};
export class Matchmaker {
 private limits=new Map<string,{start:number;count:number}>();
 private rateChecks=0;
 constructor(private state:DurableObjectState){}
 private allow(ip:string,path:string,limit:number,now:number){
  const key=ip+':'+path;const current=this.limits.get(key);
  if(!current&&this.limits.size>=5000)return false;
  if(!current||now-current.start>=60_000){this.limits.set(key,{start:now,count:1});return true}
  if(current.count>=limit)return false;current.count++;return true;
 }
 async fetch(request:Request):Promise<Response>{return this.handle(request)}
 private async handle(request:Request):Promise<Response>{
  const url=new URL(request.url),now=Date.now(),path=url.pathname;
  const ip=request.headers.get('CF-Connecting-IP')??'unknown';
  this.rateChecks++;
  if((this.rateChecks&63)===0)for(const [key,value] of this.limits)if(now-value.start>=60_000)this.limits.delete(key);
  const limit=path==='/queue'?10:path==='/status'?120:30;
  if(!this.allow(ip,path,limit,now))return json({error:'Too many matchmaking requests. Please wait a moment.'},429);
  let payload:Record<string,unknown>|null=null,ticket='';
  if(request.method==='POST'&&path==='/queue'){
   const parsed=await readBoundedJson(request);
   if(!parsed.ok)return json({error:parsed.tooLarge?'Request too large':'Invalid JSON'},parsed.tooLarge?413:400);
   if(!parsed.value||typeof parsed.value!=='object'||Array.isArray(parsed.value))return json({error:'Invalid matchmaking request'},400);
   payload=parsed.value as Record<string,unknown>;
   const {ticket:value,peerId,mode}=payload;
   if(typeof value!=='string'||!/^[a-f0-9-]{20,64}$/i.test(value)||typeof peerId!=='string'||peerId.length<4||peerId.length>128||!/^[A-Za-z0-9._-]+$/.test(peerId)||(mode!=='classic'&&mode!=='battle'))return json({error:'Invalid matchmaking request'},400);
   ticket=value;
  }else if((request.method==='GET'&&path==='/status')||(request.method==='DELETE'&&path==='/queue')){
   ticket=url.searchParams.get('ticket')??'';
   if(!/^[a-f0-9-]{20,64}$/i.test(ticket))return json({error:'Invalid ticket'},400);
  }else return json({error:'Method not allowed'},405);

  // This namespace is SQLite-backed: synchronous KV operations inside
  // transactionSync keep queue read-modify-write atomic without async locks.
  return this.state.storage.transactionSync(()=>{
   let state=this.state.storage.kv.get<QueueState>('queue')??emptyQueue();
   if(request.method==='POST'&&payload){
    const {peerId,mode}=payload as {peerId:string;mode:MatchMode};
    if(state.waiting.length>=200&&!state.waiting.some(item=>item.ticket===ticket))return json({error:'Matchmaking queue is full'},503);
    state=enqueuePlayer(state,{ticket,peerId,mode,createdAt:now},now);
    this.state.storage.kv.put('queue',state);
    return json(state.tickets[ticket]??{state:'waiting',expiresAt:now+120000});
   }
   if(request.method==='GET'){
    const result=readTicket(state,ticket,now);state=result.state;this.state.storage.kv.put('queue',state);
    return json(result.result??{state:'expired'});
   }
   state=cancelPlayer(state,ticket,now);this.state.storage.kv.put('queue',state);
   return json({state:'cancelled'});
  });
 }
}
