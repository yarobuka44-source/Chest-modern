import {QUEUE_TTL_MS,type MatchMode} from './matchmaking-core';
export type PublicMatch={state:'matched';peerId:string;role:'host'|'guest';expiresAt:number};
type QueueStatus={state:'waiting'|'cancelled'|'expired'|'matched';peerId?:string;role?:'host'|'guest';expiresAt?:number};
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
 let data:QueueStatus;try{data=await response.json() as QueueStatus}catch{throw new Error('Matchmaking service returned an invalid response.')}
 if(!response.ok)throw new Error((data as QueueStatus&{error?:string}).error??'Matchmaking service is unavailable.');
 return data;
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
