import {describe,expect,it} from 'vitest';
import {Chess} from 'chess.js';

describe('classic chess draw and record rules',()=>{
  it('recognizes insufficient material',()=>{
    const game=new Chess('8/8/8/8/8/8/4k3/6K1 w - - 0 1');
    expect(game.isInsufficientMaterial()).toBe(true);
    expect(game.isDraw()).toBe(true);
  });

  it('recognizes the fifty-move rule',()=>{
    const game=new Chess('4k3/8/8/8/8/8/8/4K2R w - - 100 1');
    expect(game.isDrawByFiftyMoves()).toBe(true);
    expect(game.isDraw()).toBe(true);
  });

  it('recognizes threefold repetition after the same position occurs three times',()=>{
    const game=new Chess();
    for(const move of ['Nf3','Nf6','Ng1','Ng8','Nf3','Nf6','Ng1','Ng8'])game.move(move);
    expect(game.isThreefoldRepetition()).toBe(true);
    expect(game.isDraw()).toBe(true);
  });

  it('round-trips a completed game through PGN without changing its final position',()=>{
    const original=new Chess();
    for(const move of ['e4','e5','Nf3','Nc6','Bb5','a6','Ba4','Nf6','O-O'])original.move(move);
    const restored=new Chess();
    restored.loadPgn(original.pgn());
    expect(restored.fen()).toBe(original.fen());
    expect(restored.history()).toEqual(original.history());
  });

  it('rejects malformed PGN without mutating a separate live game',()=>{
    const live=new Chess();
    live.move('e4');
    const before=live.fen();
    const candidate=new Chess();
    expect(()=>candidate.loadPgn('[Event "broken"]\\n1. e4 e5 2. this-is-not-a-move')).toThrow();
    expect(live.fen()).toBe(before);
  });
});
