import {describe,it,expect} from 'vitest';
import {getCollectionProgress} from './collection';
import {emptyStats,recordMatch,type MatchRecord} from './stats';
const match=(id:string,extra:Partial<MatchRecord>={}):MatchRecord=>({id,date:'2026-12-27T00:00:00Z',mode:'classic',opponent:'bot',outcome:'win',userSide:'w',plies:20,pgn:'1. e4',styleId:'demon-slayer',...extra});
describe('hero collection and achievements',()=>{
 it('tracks hero mastery, XP and level locally',()=>{let stats=emptyStats();stats=recordMatch(stats,match('a'));stats=recordMatch(stats,match('b',{styleId:'celestial'}));const p=getCollectionProgress(stats);expect(p.xp).toBe(300);expect(p.level).toBe(1);expect(p.heroes.find(x=>x.styleId==='demon-slayer')?.matches).toBe(1);expect(p.heroes).toHaveLength(6)});
 it('unlocks achievements from completed match history',()=>{let stats=emptyStats();stats=recordMatch(stats,match('a'));stats=recordMatch(stats,match('b',{mode:'battle',opponent:'friend',styleId:'celestial'}));stats=recordMatch(stats,match('c',{mode:'battle',opponent:'friend',styleId:'cyberpunk'}));const p=getCollectionProgress(stats);expect(p.achievements.find(x=>x.id==='first-win')?.unlocked).toBe(true);expect(p.achievements.find(x=>x.id==='battle-ready')?.unlocked).toBe(false);expect(p.achievements.find(x=>x.id==='style-explorer')?.progress).toBe(3)});
});
