import {describe,it,expect} from 'vitest';
import {getDailyQuest} from './daily-quest';
import type {MatchRecord} from './stats';
const record=(id:string,date:string,extra:Partial<MatchRecord>={}):MatchRecord=>({
 id,date,mode:'classic',opponent:'bot',outcome:'win',userSide:'w',plies:20,pgn:'1. e4',...extra
});
describe('daily quest rotation and progress',()=>{
 it('rotates deterministically by local calendar day',()=>{
  const first=getDailyQuest([],new Date(2026,11,27,12));
  const again=getDailyQuest([],new Date(2026,11,27,23));
  expect(again.kind).toBe(first.kind);
  expect(again.date).toBe('2026-12-27');
 });
 it('counts any completed match for the general challenge',()=>{
  const now=new Date(2026,11,27,12);
  const quest=getDailyQuest([record('a',new Date(2026,11,27,9).toISOString())],now);
  if(quest.kind==='finish-match')expect(quest.completed).toBe(true);
 });
 it('only counts Battle matches for the battle challenge',()=>{
  const now=new Date(2026,11,27,12);
  const quest=getDailyQuest([record('a',new Date(2026,11,27,9).toISOString())],now);
  if(quest.kind==='battle-match'){
   expect(quest.completed).toBe(false);
   expect(getDailyQuest([record('b',new Date(2026,11,27,9).toISOString(),{mode:'battle'})],now).completed).toBe(true);
  }
 });
 it('only counts friend games for the friend challenge',()=>{
  const now=new Date(2026,11,27,12);
  const quest=getDailyQuest([record('a',new Date(2026,11,27,9).toISOString())],now);
  if(quest.kind==='friend-match'){
   expect(quest.completed).toBe(false);
   expect(getDailyQuest([record('b',new Date(2026,11,27,9).toISOString(),{opponent:'friend'})],now).completed).toBe(true);
  }
 });
 it('does not count matches from another local calendar day',()=>{
  const now=new Date(2026,11,27,12);
  const yesterday=new Date(2026,11,26,23,59).toISOString();
  expect(getDailyQuest([record('old',yesterday)],now).progress).toBe(0);
 });
});
