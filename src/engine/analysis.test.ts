import {describe,it,expect} from 'vitest';
import {analyzePgn} from './analysis';
describe('quick chess move review',()=>{
 it('reviews a PGN and grades every analyzed ply',()=>{const review=analyzePgn('[Event "Test"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bb5 a6');expect(review.analyzed).toBe(6);expect(review.moves[0]).toMatchObject({ply:1,side:'w',san:'e4'});expect(review.best+review.good+review.inaccuracies+review.mistakes+review.blunders).toBe(6)});
 it('limits work and reports omitted plies',()=>{const review=analyzePgn('1. e4 e5 2. Nf3 Nc6 3. Bb5 a6',2);expect(review.analyzed).toBe(2);expect(review.omitted).toBe(4)});
 it('caps requested review work at forty plies',()=>{const pgn=Array.from({length:11},(_,i)=>`${i*2+1}. Nf3 Nf6 ${i*2+2}. Ng1 Ng8`).join(' ');const review=analyzePgn(pgn,1000);expect(review.analyzed).toBe(40);expect(review.omitted).toBe(4)});
 it('treats negative and non-finite limits safely',()=>{expect(analyzePgn('1. e4 e5',-4).analyzed).toBe(0);expect(analyzePgn('1. e4 e5',Number.NaN).analyzed).toBe(2)});
 it('handles an empty game',()=>expect(analyzePgn('')).toMatchObject({analyzed:0,omitted:0}));
});
