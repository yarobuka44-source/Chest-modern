import {describe,it,expect} from 'vitest';
import {isRoomMessage,isRoomMessageAllowed,type RoomMessage} from './room';

const snapshot={fen:'start',pgn:'',styleId:'demon-slayer',mode:'classic' as const,
 battle:{enabled:false,energy:{w:3,b:3},queenGuard:{w:0,b:0},nextQueenCaptureBonus:{w:false,b:false},
 nextQueenMoveBonus:{w:false,b:false},nextOtherMoveBonus:{w:false,b:false},nextPawnCaptureBonus:{w:false,b:false},
 guardEnergyBonus:{w:false,b:false},guardEnergyPaid:{w:false,b:false},resolve:{w:0,b:0},lastSkill:''},
 abilities:{w:{charged:false,uses:0,lastUsed:'',piece:'q' as const,owner:null},b:{charged:false,uses:0,lastUsed:'',piece:'q' as const,owner:null}}};

describe('friend room protocol',()=>{
 it('uses explicit serializable game messages',()=>{const message:RoomMessage={type:'move',...snapshot,from:'e2',to:'e4',capture:false};expect(JSON.parse(JSON.stringify(message))).toEqual(message)});
 it('rejects malformed snapshots before game logic',()=>{expect(isRoomMessage({type:'hello',...snapshot,styleId:'../bad'})).toBe(false);expect(isRoomMessage({type:'hello',...snapshot,fen:'x'.repeat(129)})).toBe(false)});
 it('rejects malformed moves and promotion values',()=>{expect(isRoomMessage({type:'move',...snapshot,from:'e9',to:'e4',capture:false})).toBe(false);expect(isRoomMessage({type:'move',...snapshot,from:'e7',to:'e8',capture:false,promotion:'king'})).toBe(false)});
 it('accepts valid chat only within the protocol limit',()=>{expect(isRoomMessage({type:'chat',text:'hello'})).toBe(true);expect(isRoomMessage({type:'chat',text:'x'.repeat(501)})).toBe(false)});
 it('enforces host and guest message authority',()=>{
  const move:RoomMessage={type:'move',...snapshot,from:'e2',to:'e4',capture:false};
  const hello:RoomMessage={type:'hello',...snapshot};
  const reset:RoomMessage={type:'reset',...snapshot};
  const skill:RoomMessage={type:'skill',side:'b'};
  expect(isRoomMessageAllowed('host',move)).toBe(true);
  expect(isRoomMessageAllowed('host',skill)).toBe(true);
  expect(isRoomMessageAllowed('host',hello)).toBe(false);
  expect(isRoomMessageAllowed('host',reset)).toBe(false);
  expect(isRoomMessageAllowed('guest',hello)).toBe(true);
  expect(isRoomMessageAllowed('guest',reset)).toBe(true);
  expect(isRoomMessageAllowed('guest',skill)).toBe(false);
 });
});