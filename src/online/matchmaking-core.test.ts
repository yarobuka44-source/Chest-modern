import {describe,it,expect} from 'vitest';
import {cancelPlayer,emptyQueue,enqueuePlayer,readTicket} from './matchmaking-core';
describe('public matchmaking queue',()=>{
 it('pairs same-mode players with host and guest roles',()=>{
  let state=enqueuePlayer(emptyQueue(),{ticket:'ticket-00000000000000000001',peerId:'peer-alpha',mode:'classic',createdAt:100},100);
  state=enqueuePlayer(state,{ticket:'ticket-00000000000000000002',peerId:'peer-beta',mode:'classic',createdAt:200},200);
  expect(state.tickets['ticket-00000000000000000001']).toMatchObject({state:'matched',peerId:'peer-beta',role:'host'});
  expect(state.tickets['ticket-00000000000000000002']).toMatchObject({state:'matched',peerId:'peer-alpha',role:'guest'});
 });
 it('does not pair different game modes',()=>{
  let state=enqueuePlayer(emptyQueue(),{ticket:'ticket-00000000000000000001',peerId:'peer-alpha',mode:'classic',createdAt:100},100);
  state=enqueuePlayer(state,{ticket:'ticket-00000000000000000002',peerId:'peer-beta',mode:'battle',createdAt:200},200);
  expect(state.waiting).toHaveLength(2);
 });
 it('expires stale queue entries',()=>{
  const state=enqueuePlayer(emptyQueue(),{ticket:'ticket-00000000000000000001',peerId:'peer-alpha',mode:'classic',createdAt:100},100);
  expect(readTicket(state,'ticket-00000000000000000001',120101).result).toBeNull();
 });
 it('cancels a waiting player',()=>{
  let state=enqueuePlayer(emptyQueue(),{ticket:'ticket-00000000000000000001',peerId:'peer-alpha',mode:'classic',createdAt:100},100);
  state=cancelPlayer(state,'ticket-00000000000000000001',200);
  expect(state.waiting).toHaveLength(0);
  expect(state.tickets['ticket-00000000000000000001'].state).toBe('cancelled');
 });
 it('does not duplicate a ticket when a queue request is retried',()=>{
  let state=enqueuePlayer(emptyQueue(),{ticket:'ticket-00000000000000000001',peerId:'peer-alpha',mode:'classic',createdAt:100},100);
  state=enqueuePlayer(state,{ticket:'ticket-00000000000000000001',peerId:'peer-alpha',mode:'classic',createdAt:200},200);
  expect(state.waiting).toHaveLength(1);
  expect(state.waiting[0].createdAt).toBe(100);
 });
 it('replaces an older waiting ticket from the same peer',()=>{
  let state=enqueuePlayer(emptyQueue(),{ticket:'ticket-00000000000000000001',peerId:'peer-alpha',mode:'classic',createdAt:100},100);
  state=enqueuePlayer(state,{ticket:'ticket-00000000000000000002',peerId:'peer-alpha',mode:'classic',createdAt:200},200);
  expect(state.waiting).toHaveLength(1);
  expect(state.waiting[0].ticket).toBe('ticket-00000000000000000002');
  expect(state.tickets['ticket-00000000000000000001'].state).toBe('cancelled');
 });

 it('does not overwrite a completed match when a late cancellation arrives',()=>{
  let state=enqueuePlayer(emptyQueue(),{ticket:'ticket-00000000000000000001',peerId:'peer-alpha',mode:'classic',createdAt:100},100);
  state=enqueuePlayer(state,{ticket:'ticket-00000000000000000002',peerId:'peer-beta',mode:'classic',createdAt:200},200);
  state=cancelPlayer(state,'ticket-00000000000000000001',300);
  expect(readTicket(state,'ticket-00000000000000000002',300).result).toMatchObject({state:'matched',peerId:'peer-alpha',role:'guest'});
 });

});
