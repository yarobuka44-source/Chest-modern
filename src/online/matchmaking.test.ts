import {describe,it,expect} from 'vitest';
import {parseQueueStatus} from './matchmaking';
describe('public matchmaking response validation',()=>{
 it('accepts a waiting ticket',()=>expect(parseQueueStatus({state:'waiting',expiresAt:1234})).toMatchObject({state:'waiting'}));
 it('accepts a valid reciprocal match assignment',()=>expect(parseQueueStatus({state:'matched',peerId:'peer-1234',role:'guest',expiresAt:1234})).toMatchObject({state:'matched',peerId:'peer-1234',role:'guest'}));
 it('rejects unknown and malformed states',()=>{
  expect(()=>parseQueueStatus({state:'connected'})).toThrow(/unknown queue state/);
  expect(()=>parseQueueStatus(null)).toThrow(/invalid response/);
  expect(()=>parseQueueStatus({state:'waiting',expiresAt:'later'})).toThrow(/invalid expiry/);
 });
 it('rejects invalid matched peer assignments',()=>{
  expect(()=>parseQueueStatus({state:'matched',peerId:'bad id',role:'guest'})).toThrow(/invalid opponent assignment/);
  expect(()=>parseQueueStatus({state:'matched',peerId:'peer-1234',role:'spectator'})).toThrow(/invalid opponent assignment/);
 });
});
