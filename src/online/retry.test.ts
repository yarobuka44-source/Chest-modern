import {describe,it,expect} from 'vitest';
import {getFriendRoomRetryTarget} from './retry';

describe('friend room retry target',()=>{
 it('re-enters public matchmaking as a fresh host after either peer role fails',()=>{
  expect(getFriendRoomRetryTarget('guest','old-peer-id',true)).toEqual({role:'host',code:'',quickMatch:true});
  expect(getFriendRoomRetryTarget('host','',true)).toEqual({role:'host',code:'',quickMatch:true});
 });
 it('retries a private host room without a peer code',()=>{
  expect(getFriendRoomRetryTarget('host','host-peer-id',false)).toEqual({role:'host',code:'',quickMatch:false});
 });
 it('retries a private guest room with its existing invite code',()=>{
  expect(getFriendRoomRetryTarget('guest','friend-room-id',false)).toEqual({role:'guest',code:'friend-room-id',quickMatch:false});
 });
 it('defaults an unknown private retry to guest mode',()=>{
  expect(getFriendRoomRetryTarget(null,'friend-room-id',false)).toEqual({role:'guest',code:'friend-room-id',quickMatch:false});
 });
});
