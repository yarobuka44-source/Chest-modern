import {describe,it,expect} from 'vitest';
import {createRoomMessageRateLimiter,isRoomMessage,isRoomMessageAllowed,isValidRoomCode,type RoomMessage} from './room';

const snapshot={fen:'start',pgn:'',styleId:'demon-slayer',mode:'classic' as const,
 battle:{enabled:false,energy:{w:3,b:3},queenGuard:{w:0,b:0},nextQueenCaptureBonus:{w:false,b:false},
 nextQueenMoveBonus:{w:false,b:false},nextOtherMoveBonus:{w:false,b:false},nextPawnCaptureBonus:{w:false,b:false},
 guardEnergyBonus:{w:false,b:false},guardEnergyPaid:{w:false,b:false},resolve:{w:0,b:0},lastSkill:''},
 abilities:{w:{charged:false,uses:0,lastUsed:'',piece:'q' as const,owner:null},b:{charged:false,uses:0,lastUsed:'',piece:'q' as const,owner:null}}};

describe('friend room protocol',()=>{
 it('accepts safe PeerJS invite IDs and trims surrounding whitespace',()=>{
  expect(isValidRoomCode('peer-id_123')).toBe(true);
  expect(isValidRoomCode('  peer.id-123  ')).toBe(true);
 });
 it('rejects empty, oversized, whitespace, and unsafe invite IDs',()=>{
  expect(isValidRoomCode('')).toBe(false);
  expect(isValidRoomCode('   ')).toBe(false);
  expect(isValidRoomCode('peer id')).toBe(false);
  expect(isValidRoomCode('peer\\nID')).toBe(false);
  expect(isValidRoomCode('x'.repeat(129))).toBe(false);
  expect(isValidRoomCode('../peer')).toBe(false);
 });
 it('rejects peer payloads that exceed the UTF-8 byte budget',()=>{
  expect(isRoomMessage({type:'chat',text:'😀'.repeat(8_200)})).toBe(false);
 });
 it('rejects oversized or non-serializable peer payloads',()=>{
  expect(isRoomMessage({type:'chat',text:'ok',extra:'x'.repeat(33_000)})).toBe(false);
  expect(isRoomMessage([])).toBe(false);
  const circular:Record<string,unknown>={type:'chat',text:'hello'};
  circular.self=circular;
  expect(isRoomMessage(circular)).toBe(false);
 });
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

 it('limits incoming chat bursts and resets after the time window',()=>{
  const allow=createRoomMessageRateLimiter(2,1000);
  expect(allow(100)).toBe(true);
  expect(allow(200)).toBe(true);
  expect(allow(300)).toBe(false);
  expect(allow(1099)).toBe(false);
  expect(allow(1100)).toBe(true);
 });
 it('fails closed for invalid rate-limiter timestamps',()=>{
  const allow=createRoomMessageRateLimiter();
  expect(allow(Number.NaN)).toBe(false);
  expect(allow(100)).toBe(true);
 });

 it('bounds all incoming room events even when they are not chat',()=>{
  const allow=createRoomMessageRateLimiter(30,10_000);
  for(let i=0;i<30;i++)expect(allow(100+i)).toBe(true);
  expect(allow(130)).toBe(false);
  expect(allow(10_100)).toBe(true);
 });

});