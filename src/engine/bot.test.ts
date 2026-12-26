import {describe,it,expect} from 'vitest';
import {Chess} from 'chess.js';
import {chooseBotMove} from './bot';
describe('offline chess bot',()=>{
 it('returns a legal move for the side to move',()=>{const game=new Chess();const move=chooseBotMove(game.fen(),'easy');expect(move).not.toBeNull();expect(()=>game.move(move!)).not.toThrow()});
 it('returns a legal move in a tactical position',()=>{const game=new Chess('7k/p7/8/8/8/8/8/Q6K w - - 0 1');const move=chooseBotMove(game.fen(),'hard');expect(move).not.toBeNull();expect(()=>game.move(move!)).not.toThrow()});
 it('returns null after game over',()=>{const game=new Chess('7k/6Q1/6K1/8/8/8/8/8 b - - 0 1');expect(chooseBotMove(game.fen())).toBeNull()});
 it('finds a forced checkmate when it is available',()=>{
  const game=new Chess('7k/5K2/6Q1/8/8/8/8/8 w - - 0 1');
  const move=chooseBotMove(game.fen(),'hard');
  expect(move).not.toBeNull();
  game.move(move!);
  expect(game.isCheckmate()).toBe(true);
 });
 it('does not try to move from a stalemate position',()=>{
  const game=new Chess('7k/5K2/6Q1/8/8/8/8/8 b - - 0 1');
  expect(game.isStalemate()).toBe(true);
  expect(chooseBotMove(game.fen(),'normal')).toBeNull();
 });

});
