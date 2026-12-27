import {describe,it,expect} from 'vitest';
import worker,{Matchmaker,readBoundedJson} from './worker';

function createService(){
 const values=new Map<string,unknown>();
 const kv={
  get:<T>(key:string)=>values.get(key) as T|undefined,
  put:(key:string,value:unknown)=>{values.set(key,value)}
 };
 const storage={kv,transactionSync:<T>(callback:()=>T)=>callback()};
 const state={storage} as unknown as DurableObjectState;
 return new Matchmaker(state);
}
const ticket=(n:number)=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
function request(path:string,method='GET',body?:unknown,ip='192.0.2.1'){
 return new Request('https://matchmaker.test'+path,{
  method,
  headers:{'CF-Connecting-IP':ip,...(body===undefined?{}:{'Content-Type':'application/json'})},
  ...(body===undefined?{}:{body:JSON.stringify(body)})
 });
}

describe('matchmaking request body limits',()=>{
 it('parses a small JSON request',async()=>{
  const req=new Request('https://example.test/queue',{method:'POST',body:JSON.stringify({ticket:'abc'})});
  await expect(readBoundedJson(req)).resolves.toEqual({ok:true,value:{ticket:'abc'}});
 });
 it('rejects oversized bodies even without a Content-Length header',async()=>{
  const req=new Request('https://example.test/queue',{method:'POST',body:JSON.stringify({payload:'x'.repeat(4096)})});
  expect(req.headers.has('content-length')).toBe(false);
  await expect(readBoundedJson(req)).resolves.toEqual({ok:false,tooLarge:true});
 });
 it('rejects malformed JSON',async()=>{
  const req=new Request('https://example.test/queue',{method:'POST',body:'{"ticket":'});
  await expect(readBoundedJson(req)).resolves.toEqual({ok:false,tooLarge:false});
 });
 it('rejects a declared oversized body before reading it',async()=>{
  const req=new Request('https://example.test/queue',{method:'POST',headers:{'Content-Length':'4096'},body:'{}'});
  await expect(readBoundedJson(req)).resolves.toEqual({ok:false,tooLarge:true});
 });
 it('pairs concurrent queue arrivals without losing either ticket',async()=>{
  const service=createService();
  const [first,second]=await Promise.all([
   service.fetch(request('/queue','POST',{ticket:ticket(60),peerId:'peer-theta',mode:'classic'})),
   service.fetch(request('/queue','POST',{ticket:ticket(61),peerId:'peer-iota',mode:'classic'}))
  ]);
  expect(await first.json()).toMatchObject({state:'waiting'});
  expect(await second.json()).toMatchObject({state:'matched',peerId:'peer-theta',role:'guest'});
  const status=await service.fetch(request('/status?ticket='+ticket(60)));
  expect(await status.json()).toMatchObject({state:'matched',peerId:'peer-iota',role:'host'});
 });

});

describe('matchmaking Worker API',()=>{
 it('pairs same-mode players and exposes reciprocal status',async()=>{
  const service=createService();
  const first=await service.fetch(request('/queue','POST',{ticket:ticket(1),peerId:'peer-alpha',mode:'classic'}));
  expect((await first.json() as {state:string}).state).toBe('waiting');
  const second=await service.fetch(request('/queue','POST',{ticket:ticket(2),peerId:'peer-beta',mode:'classic'}));
  expect(await second.json()).toMatchObject({state:'matched',peerId:'peer-alpha',role:'guest'});
  const status=await service.fetch(request('/status?ticket='+ticket(1)));
  expect(await status.json()).toMatchObject({state:'matched',peerId:'peer-beta',role:'host'});
 });
 it('keeps different game modes in separate waiting slots',async()=>{
  const service=createService();
  await service.fetch(request('/queue','POST',{ticket:ticket(3),peerId:'peer-gamma',mode:'classic'}));
  const response=await service.fetch(request('/queue','POST',{ticket:ticket(4),peerId:'peer-delta',mode:'battle'}));
  expect((await response.json() as {state:string}).state).toBe('waiting');
 });
 it('cancels a waiting ticket',async()=>{
  const service=createService();
  await service.fetch(request('/queue','POST',{ticket:ticket(5),peerId:'peer-epsilon',mode:'classic'}));
  const response=await service.fetch(request('/queue?ticket='+ticket(5),'DELETE'));
  expect(await response.json()).toMatchObject({state:'cancelled'});
  const status=await service.fetch(request('/status?ticket='+ticket(5)));
  expect(await status.json()).toMatchObject({state:'cancelled'});
 });
 it('rejects unsupported methods and invalid status tickets',async()=>{
  const service=createService();
  const unsupported=await service.fetch(request('/queue','PUT'));
  expect(unsupported.status).toBe(405);
  const invalidStatus=await service.fetch(request('/status?ticket=bad'));
  expect(invalidStatus.status).toBe(400);
 });
 it('rejects oversized request bodies at the API boundary',async()=>{
  const service=createService();
  const response=await service.fetch(request('/queue','POST',{ticket:ticket(70),peerId:'peer-'+ 'x'.repeat(3000),mode:'classic'}));
  expect(response.status).toBe(413);
 });
 it('rejects malformed requests and throttles repeated queue calls',async()=>{
  const service=createService();
  const invalid=await service.fetch(request('/queue','POST',{ticket:'bad',peerId:'peer-zeta',mode:'classic'},'192.0.2.2'));
  expect(invalid.status).toBe(400);
  let last:Response|null=null;
  for(let i=0;i<10;i++)last=await service.fetch(request('/queue','POST',{ticket:ticket(20+i),peerId:'peer-'+i,mode:'classic'}));
  expect(last?.status).toBe(200);
  const limited=await service.fetch(request('/queue','POST',{ticket:ticket(40),peerId:'peer-last',mode:'classic'}));
  expect(limited.status).toBe(429);
 });
});

describe('matchmaking Worker entrypoint',()=>{
 it('serves health without accessing the Durable Object',async()=>{
  let accessed=false;
  const env={MATCHMAKER:{idFromName:()=>{accessed=true;return 'queue'},get:()=>{throw new Error('unexpected Durable Object access')}}} as any;
  const response=await worker.fetch(new Request('https://matchmaker.test/health'),env);
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ok:true,service:'yaro-chess-matchmaker'});
  expect(accessed).toBe(false);
 });
 it('handles preflight and unknown paths at the Worker boundary',async()=>{
  const env={} as any;
  const preflight=await worker.fetch(new Request('https://matchmaker.test/queue',{method:'OPTIONS'}),env);
  expect(preflight.status).toBe(204);
  expect(preflight.headers.get('Access-Control-Allow-Origin')).toBe('*');
  const missing=await (await import('./worker')).default.fetch(new Request('https://matchmaker.test/missing'),env);
  expect(missing.status).toBe(404);
 });
 it('routes queue requests to the single global Durable Object',async()=>{
  const service=createService();let objectName='';
  const env={MATCHMAKER:{idFromName:(name:string)=>{objectName=name;return 'global'},get:()=>({fetch:(req:Request)=>service.fetch(req)})}} as any;
  const response=await (await import('./worker')).default.fetch(request('/queue','POST',{ticket:ticket(90),peerId:'peer-entrypoint',mode:'classic'}),env);
  expect(objectName).toBe('global-queue');
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({state:'waiting'});
 });
});
