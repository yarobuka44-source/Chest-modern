import type { QueenHero } from './queen-heroes';
export type BattleModeState={enabled:boolean;energy:{w:number;b:number};queenGuard:{w:number;b:number};resolve:{w:number;b:number};lastSkill:string};
export function createBattleState(enabled=false):BattleModeState{return {enabled,energy:{w:3,b:3},queenGuard:{w:0,b:0},resolve:{w:0,b:0},lastSkill:''};}
export function gainBattleEnergy(state:BattleModeState,side:'w'|'b',amount=1):BattleModeState{return {...state,energy:{...state.energy,[side]:Math.min(5,state.energy[side]+Math.max(0,amount))}};}
export function activateQueenSkill(state:BattleModeState,side:'w'|'b',hero:QueenHero):{state:BattleModeState;ok:boolean;message:string}{
 if(!state.enabled)return {state,ok:false,message:'Battle Mode is not active.'};
 const cost=hero.id==='saitama'?3:2;
 if(state.energy[side]<cost)return {state,ok:false,message:`Need ${cost} energy to use ${hero.skill}.`};
 const next={...state,energy:{...state.energy,[side]:state.energy[side]-cost},queenGuard:{...state.queenGuard,[side]:Math.max(state.queenGuard[side],1)},lastSkill:hero.skill};
 return {state:next,ok:true,message:`${hero.skill} activated — Queen guard online for one enemy capture.`};
}
export function blockGuardedQueenCapture(state:BattleModeState,defender:'w'|'b'): {state:BattleModeState;blocked:boolean}{
 if(!state.enabled||state.queenGuard[defender]===0)return {state,blocked:false};
 return {state:{...state,queenGuard:{...state.queenGuard,[defender]:0}},blocked:true};
}
export function onQueenCapture(state:BattleModeState,side:'w'|'b'):BattleModeState{return gainBattleEnergy(state,side,1);}
