import {describe,it,expect} from 'vitest';
import {Chess} from 'chess.js';
import {chooseBotMove,evaluatePosition} from './bot';
describe('offline chess bot',()=>{
 it('evaluates the initial position symmetrically',()=>{
  const game=new Chess();
  expect(evaluatePosition(game.fen(),'w')).toBe(0);
  expect(evaluatePosition(game.fen(),'b')).toBe(0);
 });
 it('scores the same position as exact opposites for each perspective',()=>{
  const fen='r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 1';
  expect(evaluatePosition(fen,'w')+evaluatePosition(fen,'b')).toBe(0);
 });
 it('recognizes a material advantage without changing legal move selection contracts',()=>{
  const fen='7k/8/8/8/8/8/6Q1/7K w - - 0 1';
  expect(evaluatePosition(fen,'w')).toBeGreaterThan(0);
 });

 it('returns a legal move for the side to move',()=>{const game=new Chess();const move=chooseBotMove(game.fen(),'easy');expect(move).not.toBeNull();expect(()=>game.move(move!)).not.toThrow()});
 it('returns a legal move in a tactical position',()=>{const game=new Chess('7k/p7/8/8/8/8/8/Q6K w - - 0 1');const move=chooseBotMove(game.fen(),'hard');expect(move).not.toBeNull();expect(()=>game.move(move!)).not.toThrow()});
 it('returns null after game over',()=>{const game=new Chess('7k/6Q1/6K1/8/8/8/8/8 b - - 0 1');expect(chooseBotMove(game.fen())).toBeNull()});
 it('does not mutate the caller game while searching',()=>{
  const game=new Chess();
  const before=game.fen();
  expect(chooseBotMove(before,'hard')).not.toBeNull();
  expect(game.fen()).toBe(before);
 });
 it('promotes a pawn when promotion is the best legal move',()=>{
  const game=new Chess('7k/P7/8/8/8/8/8/7K w - - 0 1');
  const move=chooseBotMove(game.fen(),'normal');
  expect(move).not.toBeNull();
  expect(move?.from).toBe('a7');
  expect(move?.to).toBe('a8');
  expect(move?.promotion).toBe('q');
  expect(()=>game.move(move!)).not.toThrow();
  expect(game.get('a8')?.type).toBe('q');
 });
 it('takes a checking queen when the capture is legal',()=>{
  const game=new Chess('7k/8/8/8/8/8/6q1/6RK w - - 0 1');
  expect(game.isCheck()).toBe(true);
  const move=chooseBotMove(game.fen(),'hard');
  expect(move).toEqual({from:'g1',to:'g2'});
  expect(()=>game.move(move!)).not.toThrow();
  expect(game.get('g2')?.type).toBe('r');
 });
 it('does not return a move when only kings remain',()=>{const game=new Chess('8/8/8/8/8/8/4k3/7K w - - 0 1');expect(game.isInsufficientMaterial()).toBe(true);expect(chooseBotMove(game.fen(),'normal')).toBeNull()});
 it('does not continue searching after the fifty-move draw threshold',()=>{const game=new Chess('7k/8/8/8/8/8/6R1/K7 w - - 100 51');expect(game.isDrawByFiftyMoves()).toBe(true);expect(chooseBotMove(game.fen(),'hard')).toBeNull()});
 it('does not try to move from a stalemate position',()=>{
  const game=new Chess('7k/5K2/6Q1/8/8/8/8/8 b - - 0 1');
  expect(game.isStalemate()).toBe(true);
  expect(chooseBotMove(game.fen(),'normal')).toBeNull();
 });


 it('takes a forced checkmate instead of a quiet move',()=>{
  const game=new Chess('7k/8/5KQ1/8/8/8/8/8 w - - 0 1');
  const move=chooseBotMove(game.fen(),'easy');
  expect(move).not.toBeNull();
  const result=game.move(move!);
  expect(result.san).toContain('#');
  expect(game.isCheckmate()).toBe(true);
 });

});
