import { describe, expect, it } from 'vitest';
import { emptyStats, loadStats, recordMatch, summarizeStats, type MatchRecord } from './stats';
const match = (id: string, outcome: MatchRecord['outcome'], opponent: MatchRecord['opponent']='bot'): MatchRecord => ({
  id, date:'2026-12-26T00:00:00.000Z', mode:'classic', opponent, outcome,
  userSide: outcome==='white-win'||outcome==='black-win'?null:'w', plies:12, pgn:'1. e4 e5'
});
describe('local player statistics',()=>{
  it('records a match once and keeps newest history first',()=>{
    const first=recordMatch(emptyStats(),match('a','win'));
    expect(recordMatch(first,match('a','win'))).toBe(first);
    expect(recordMatch(first,match('b','loss')).history.map(x=>x.id)).toEqual(['b','a']);
  });
  it('summarizes win rate, streaks and opponent types',()=>{
    let stats=emptyStats();
    stats=recordMatch(stats,match('1','win'));
    stats=recordMatch(stats,match('2','win','friend'));
    stats=recordMatch(stats,match('3','draw'));
    stats=recordMatch(stats,match('4','loss'));
    expect(summarizeStats(stats)).toMatchObject({games:4,wins:2,losses:1,draws:1,winRate:50,currentStreak:0,bestStreak:2,botGames:3,friendGames:1});
  });
  it('keeps local hotseat color results out of personal win-rate calculations',()=>{
    const stats=recordMatch(emptyStats(),match('1','white-win','local'));
    expect(summarizeStats(stats)).toMatchObject({games:1,wins:0,losses:0,draws:0,winRate:0,localGames:1});
  });
  it('drops records with invalid dates from local storage',()=>{
    const invalid={...match('bad','win'),date:'not-a-date'};
    const loaded=loadStats(JSON.stringify({version:1,history:[invalid,match('good','draw')]}));
    expect(loaded.history.map(item=>item.id)).toEqual(['good']);
  });
  it('deduplicates repeated match IDs while keeping the newest record',()=>{
    const older={...match('same','loss'),date:'2026-12-25T00:00:00.000Z'};
    const newer={...match('same','win'),date:'2026-12-26T00:00:00.000Z'};
    const loaded=loadStats(JSON.stringify({version:1,history:[newer,older,match('other','draw')]}));
    expect(loaded.history.map(item=>[item.id,item.outcome])).toEqual([['same','win'],['other','draw']]);
  });
  it('rejects unsupported versions and oversized UTF-8 storage payloads',()=>{
    expect(loadStats(JSON.stringify({version:2,history:[match('future','win')]}))).toEqual(emptyStats());
    expect(loadStats('😀'.repeat(1_000_001))).toEqual(emptyStats());
  });
  it('rejects records with oversized identifiers and dates',()=>{
    const longId={...match('x'.repeat(129),'win')};
    const longDate={...match('date','win'),date:'2'.repeat(41)};
    const loaded=loadStats(JSON.stringify({version:1,history:[longId,longDate,match('valid','draw')]}));
    expect(loaded.history.map(item=>item.id)).toEqual(['valid']);
  });
  it('recovers safely from invalid storage and caps history at 100',()=>{
    expect(loadStats('{broken')).toEqual(emptyStats());
    let stats=emptyStats();
    for(let i=0;i<105;i++)stats=recordMatch(stats,match(String(i),'draw'));
    expect(stats.history).toHaveLength(100);
  });
});
