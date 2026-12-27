import {describe,it,expect} from 'vitest';
import {getDailyQuest} from './daily-quest';
import type {MatchRecord} from './stats';
const record=(id:string,date:string,extra:Partial<MatchRecord>={}):MatchRecord=>({
 id,date,mode:'classic',opponent:'bot',outcome:'win',userSide:'w',plies:20,pgn:'1. e4',...extra
});
const dateFor=(kind:'finish-match'|'battle-match'|'friend-match')=>{
 for(let day=1;day<=31;day++){
  const date=new Date(2027,0,day,12);
  if(getDailyQuest([],date).kind===kind)return date;
 }
 throw new Error('Daily quest kind not found in rotation');
};
describe('daily quest rotation and progress',()=>{
 it('rotates through all three objectives over consecutive days',()=>{
  const kinds=new Set(Array.from({length:3},(_,offset)=>getDailyQuest([],new Date(2027,0,1+offset,12)).kind));
  expect(kinds).toEqual(new Set(['finish-match','battle-match','friend-match']));
 });
 it('counts any completed match for the general challenge',()=>{
  const now=dateFor('finish-match');
  expect(getDailyQuest([record('a',new Date(now.getFullYear(),now.getMonth(),now.getDate(),9).toISOString())],now).completed).toBe(true);
 });
 it('only counts Battle matches for the battle challenge',()=>{
  const now=dateFor('battle-match'),stamp=new Date(now.getFullYear(),now.getMonth(),now.getDate(),9).toISOString();
  expect(getDailyQuest([record('a',stamp)],now).completed).toBe(false);
  expect(getDailyQuest([record('b',stamp,{mode:'battle'})],now).completed).toBe(true);
 });
 it('only counts friend games for the friend challenge',()=>{
  const now=dateFor('friend-match'),stamp=new Date(now.getFullYear(),now.getMonth(),now.getDate(),9).toISOString();
  expect(getDailyQuest([record('a',stamp)],now).completed).toBe(false);
  expect(getDailyQuest([record('b',stamp,{opponent:'friend'})],now).completed).toBe(true);
 });
 it('does not count matches from another local calendar day',()=>{
  const now=dateFor('finish-match');
  const yesterday=new Date(now.getFullYear(),now.getMonth(),now.getDate()-1,23,59).toISOString();
  expect(getDailyQuest([record('old',yesterday)],now).progress).toBe(0);
 });
});
