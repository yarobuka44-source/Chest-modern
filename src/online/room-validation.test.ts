import {describe,it,expect} from 'vitest';
import {isRoomMessage,type RoomMessage} from './room';

const snapshot={fen:'start-fen',pgn:'',styleId:'demon-slayer',mode:'classic' as const};
describe('friend room message validation',()=>{
 it('accepts bounded, correctly shaped game messages',()=>{
  const move:RoomMessage={type:'move',...snapshot,from:'e2',to:'e4',capture:false};
  expect(isRoomMessage(move)).toBe(true);
  expect(isRoomMessage({type:'hello',...snapshot})).toBe(true);
  expect(isRoomMessage({type:'chat',text:'hello'})).toBe(true);
 });
 it('rejects unknown message types and malformed squares',()=>{
  expect(isRoomMessage({type:'admin',command:'win'})).toBe(false);
  expect(isRoomMessage({type:'move',...snapshot,from:'z9',to:'e4',capture:false})).toBe(false);
 });
 it('rejects oversized text, PGN and invalid style identifiers',()=>{
  expect(isRoomMessage({type:'chat',text:'x'.repeat(501)})).toBe(false);
  expect(isRoomMessage({type:'hello',...snapshot,pgn:'x'.repeat(20001)})).toBe(false);
  expect(isRoomMessage({type:'hello',...snapshot,styleId:'<script>'})).toBe(false);
 });
 it('rejects malformed Battle Mode state and ability payloads',()=>{
  expect(isRoomMessage({type:'hello',...snapshot,mode:'battle',battle:{enabled:true}})).toBe(false);
  expect(isRoomMessage({type:'hello',...snapshot,abilities:{w:{charged:true},b:{}}})).toBe(false);
 });
});
