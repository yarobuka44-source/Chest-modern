import {describe,it,expect} from 'vitest';
import {Chess} from 'chess.js';
import {chooseBotMove} from './bot';
describe('offline chess bot',()=>{
 it('returns a legal move for the side to move',()=>{const game=new Chess();const move=chooseBotMove(game.fen(),'easy');expect(move).not.toBeNull();expect(()=>game.move(move!)).not.toThrow()});
 it('finds a forced mate in one',()=>{const game=new Chess('6k1/5ppp/8/8/8/8/5PPP/5RK1 w - - 0 1');const move=chooseBotMove(game.fen(),'hard');expect(move).not.toBeNull();const result=game.move(move!);expect(result.san).toContain('#')});
 it('returns null after game over',()=>{const game=new Chess('7k/6Q1/6K1/8/8/8/8/8 b - - 0 1');expect(chooseBotMove(game.fen())).toBeNull()});
});
