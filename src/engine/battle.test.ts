import {describe,it,expect} from 'vitest';
import {createBattleState,activateQueenSkill,applyQueenPassive,blockGuardedQueenCapture,onQueenCapture,isQueenSkillPending} from './battle';
import {getStyle} from '../styles/catalog';
import {getQueenHero} from './queen-heroes';
describe('Battle Mode queen abilities',()=>{
 it('keeps skills disabled in Classic Mode',()=>{const result=activateQueenSkill(createBattleState(false),'w',getQueenHero(getStyle('demon-slayer')));expect(result.ok).toBe(false)});
 it('activates a Queen guard using energy and blocks one capture',()=>{const hero=getQueenHero(getStyle('demon-slayer'));const activated=activateQueenSkill(createBattleState(true),'w',hero);expect(activated.ok).toBe(true);expect(activated.state.energy.w).toBe(1);const blocked=blockGuardedQueenCapture(activated.state,'w');expect(blocked.blocked).toBe(true);expect(blocked.state.queenGuard.w).toBe(0);expect(blockGuardedQueenCapture(blocked.state,'w').blocked).toBe(false);const stillArmed=activateQueenSkill(createBattleState(true),'w',hero).state;const afterQuietMove=applyQueenPassive(stillArmed,getQueenHero(getStyle('demon-slayer')),'b','n');expect(afterQuietMove.queenGuard.w).toBe(0);const expired=blockGuardedQueenCapture(afterQuietMove,'w');expect(expired.blocked).toBe(false)});
 it('activates distinct Queen skills and consumes their bonuses',()=>{
 const start=createBattleState(true);
 const saitama=activateQueenSkill(start,'w',getQueenHero(getStyle('celestial'))).state;
 expect(applyQueenPassive(saitama,getQueenHero(getStyle('celestial')),'w','q','r').energy.w).toBe(4);
 const motoko=activateQueenSkill(start,'w',getQueenHero(getStyle('cyberpunk'))).state;
 expect(applyQueenPassive(motoko,getQueenHero(getStyle('cyberpunk')),'w','q').energy.w).toBe(4);
 const frieren=activateQueenSkill(start,'w',getQueenHero(getStyle('imperial'))).state;
 expect(applyQueenPassive(frieren,getQueenHero(getStyle('imperial')),'w','n').energy.w).toBe(4);
 const nezuko=activateQueenSkill(start,'w',getQueenHero(getStyle('verdant'))).state;
 expect(applyQueenPassive(nezuko,getQueenHero(getStyle('verdant')),'b','r','p').energy.w).toBe(4);
 const griffith=activateQueenSkill(start,'w',getQueenHero(getStyle('abyssal'))).state;expect(isQueenSkillPending(griffith,'w',getQueenHero(getStyle('abyssal')))).toBe(true);
 expect(blockGuardedQueenCapture(griffith,'w').state.energy.w).toBe(2);
});
it('applies different passive triggers for each Queen hero',()=>{const state=createBattleState(true);const mahoraga=applyQueenPassive(state,getQueenHero(getStyle('demon-slayer')),'b','n',undefined,'w');expect(mahoraga.energy.w).toBe(4);const griffith=applyQueenPassive(state,getQueenHero(getStyle('abyssal')),'w','q','q');expect(griffith.energy.w).toBe(5);const saitama=applyQueenPassive(state,getQueenHero(getStyle('celestial')),'w','q','r');expect(saitama.energy.w).toBe(5);const motoko=applyQueenPassive(state,getQueenHero(getStyle('cyberpunk')),'w','q');expect(motoko.energy.w).toBe(4);const frieren=applyQueenPassive(state,getQueenHero(getStyle('imperial')),'w','n');expect(frieren.energy.w).toBe(4);const nezuko=applyQueenPassive(state,getQueenHero(getStyle('verdant')),'w','r','p');expect(nezuko.energy.b).toBe(4)});
 it('expires unused Queen guards after the opponent completes one move',()=>{const hero=getQueenHero(getStyle('demon-slayer'));const armed=activateQueenSkill(createBattleState(true),'w',hero).state;const afterOpponentMove=applyQueenPassive(armed,hero,'b','n');expect(afterOpponentMove.queenGuard.w).toBe(0);expect(afterOpponentMove.guardEnergyBonus.w).toBe(false);expect(blockGuardedQueenCapture(afterOpponentMove,'w').blocked).toBe(false)});
 it('expires unused Queen guards after the opponent completes one move',()=>{const hero=getQueenHero(getStyle('demon-slayer'));const armed=activateQueenSkill(createBattleState(true),'w',hero).state;const afterOpponentMove=applyQueenPassive(armed,hero,'b','n');expect(afterOpponentMove.queenGuard.w).toBe(0);expect(afterOpponentMove.guardEnergyBonus.w).toBe(false);expect(blockGuardedQueenCapture(afterOpponentMove,'w').blocked).toBe(false)});
 it('restores energy after a Queen capture up to the cap',()=>{const state={...createBattleState(true),energy:{w:5,b:0}};expect(onQueenCapture(state,'w').energy.w).toBe(5);expect(onQueenCapture(state,'b').energy.b).toBe(1)});
});
