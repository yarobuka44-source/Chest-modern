import {QUEUE_TTL_MS,type MatchMode} from './matchmaking-core';
export type PublicMatch={state:'matched';peerId:string;role:'host'|'guest';expiresAt:number};
export type QueueStatus={state:'waiting'|'cancelled'|'expired'|'matched';peerId?:string;role?:'host'|'guest';expiresAt?:number};
export function parseQueueStatus(value:unknown):QueueStatus{
 if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('Matchmaking service returned an invalid response.');
 const data=value as Record<string,unknown>;
 if(!['waiting','cancelled','expired','matched'].includes(String(data.state)))throw new Error('Matchmaking service returned an unknown queue state.');
 if(data.expiresAt!==undefined&&(!Number.isFinite(data.expiresAt)||typeof data.expiresAt!=='number'))throw new Error('Matchmaking service returned an invalid expiry.');
 if(data.state==='matched'){
  if(typeof data.peerId!=='string'||data.peerId.length<4||data.peerId.length>128||!/^[A-Za-z0-9._-]+$/.test(data.peerId)||(data.role!=='host'&&data.role!=='guest'))throw new Error('Matchmaking service returned an invalid opponent assignment.');
 }
 return data as QueueStatus;
}
const endpoint=(import.meta.env.VITE_MATCHMAKING_URL??'').trim().replace(/\/+$/,'');
export const matchmakingConfigured=!!endpoint;
const pause=(ms:number,signal:AbortSignal)=>new Promise<void>((resolve,reject)=>{
 if(signal.aborted){reject(new DOMException('Aborted','AbortError'));return}
 const timer=window.setTimeout(()=>{signal.removeEventListener('abort',abort);resolve()},ms);
 const abort=()=>{window.clearTimeout(timer);reject(new DOMException('Aborted','AbortError'))};
 signal.addEventListener('abort',abort,{once:true});
});
async function call(url:string,init:RequestInit,signal?:AbortSignal):Promise<QueueStatus>{
 const response=await fetch(url,{...init,headers:{'Content-Type':'application/json',...(init.headers??{})},signal,cache:'no-store'});
 let raw:unknown;try{raw=await response.json()}catch{throw new Error('Matchmaking service returned an invalid response.')}
 if(!response.ok){
  const message=raw&&typeof raw==='object'&&!Array.isArray(raw)&&typeof (raw as Record<string,unknown>).error==='string'?(raw as Record<string,string>).error:'Matchmaking service is unavailable.';
  throw new Error(message);
 }
 return parseQueueStatus(raw);
}
export async function findPublicMatch(peerId:string,mode:MatchMode,signal:AbortSignal,onWaiting:()=>void):Promise<PublicMatch>{
 if(!endpoint)throw new Error('Public matchmaking is not configured yet.');
 const ticket=crypto.randomUUID();let matched=false;
 try{
  await call(endpoint+'/queue',{method:'POST',body:JSON.stringify({ticket,peerId,mode})},signal);
  const deadline=Date.now()+QUEUE_TTL_MS;
  while(Date.now()<deadline){
   await pause(1800,signal);
   const status=await call(endpoint+'/status?ticket='+encodeURIComponent(ticket),{method:'GET'},signal);
   if(status.state==='matched'&&status.peerId&&status.role){matched=true;return{state:'matched',peerId:status.peerId,role:status.role,expiresAt:status.expiresAt??Date.now()+QUEUE_TTL_MS}}
   if(status.state==='cancelled'||status.state==='expired')throw new Error('Matchmaking request expired. Try again.');
   onWaiting();
  }
  throw new Error('No opponent found yet. Please try again.');
 }finally{
  if(!matched){try{await fetch(endpoint+'/queue?ticket='+encodeURIComponent(ticket),{method:'DELETE',cache:'no-store',keepalive:true})}catch{}}
 }
}
