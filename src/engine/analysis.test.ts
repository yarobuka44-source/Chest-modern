import {describe,it,expect} from 'vitest';
import {analyzePgn} from './analysis';
describe('quick chess move review',()=>{
 it('reviews a PGN and grades every analyzed ply',()=>{const review=analyzePgn('[Event "Test"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bb5 a6');expect(review.analyzed).toBe(6);expect(review.moves[0]).toMatchObject({ply:1,side:'w',san:'e4'});expect(review.best+review.good+review.inaccuracies+review.mistakes+review.blunders).toBe(6)});
 it('limits work and reports omitted plies',()=>{const review=analyzePgn('1. e4 e5 2. Nf3 Nc6 3. Bb5 a6',2);expect(review.analyzed).toBe(2);expect(review.omitted).toBe(4)});
 it('handles an empty game',()=>expect(analyzePgn('')).toMatchObject({analyzed:0,omitted:0}));
});
