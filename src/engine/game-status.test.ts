import {describe,expect,it} from 'vitest';
import {describeGameStatus} from './game-status';
const base={checkmate:false,winner:'White' as const,stalemate:false,insufficientMaterial:false,threefoldRepetition:false,fiftyMoveRule:false,inCheck:false,turn:'White' as const};
describe('chess status announcements',()=>{
 it('shows whose turn it is',()=>expect(describeGameStatus(base)).toBe('White to move'));
 it('announces check and checkmate',()=>{
  expect(describeGameStatus({...base,inCheck:true})).toBe('White is in check!');
  expect(describeGameStatus({...base,checkmate:true,winner:'Black'})).toBe('Checkmate — Black wins');
 });
 it('distinguishes stalemate and draw rules',()=>{
  expect(describeGameStatus({...base,stalemate:true})).toBe('Stalemate');
  expect(describeGameStatus({...base,insufficientMaterial:true})).toBe('Draw · insufficient material');
  expect(describeGameStatus({...base,threefoldRepetition:true})).toBe('Draw · threefold repetition');
  expect(describeGameStatus({...base,fiftyMoveRule:true})).toBe('Draw · fifty-move rule');
 });
 it('prioritizes terminal states over check',()=>expect(describeGameStatus({...base,checkmate:true,inCheck:true})).toContain('Checkmate'));
});
