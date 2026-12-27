import {describe,it,expect} from 'vitest';
import {readBoundedJson} from './worker';

describe('matchmaking request body limits',()=>{
 it('parses a small JSON request',async()=>{
  const request=new Request('https://example.test/queue',{method:'POST',body:JSON.stringify({ticket:'abc'})});
  await expect(readBoundedJson(request)).resolves.toEqual({ok:true,value:{ticket:'abc'}});
 });
 it('rejects oversized bodies even without a Content-Length header',async()=>{
  const request=new Request('https://example.test/queue',{method:'POST',body:JSON.stringify({payload:'x'.repeat(4096)})});
  expect(request.headers.has('content-length')).toBe(false);
  await expect(readBoundedJson(request)).resolves.toEqual({ok:false,tooLarge:true});
 });
 it('rejects malformed JSON',async()=>{
  const request=new Request('https://example.test/queue',{method:'POST',body:'{"ticket":'});
  await expect(readBoundedJson(request)).resolves.toEqual({ok:false,tooLarge:false});
 });
 it('rejects a declared oversized body before reading it',async()=>{
  const request=new Request('https://example.test/queue',{method:'POST',headers:{'Content-Length':'4096'},body:'{}'});
  await expect(readBoundedJson(request)).resolves.toEqual({ok:false,tooLarge:true});
 });
});
