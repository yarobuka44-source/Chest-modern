import type { QueenHero } from './queen-heroes';
export type BattleModeState={enabled:boolean;energy:{w:number;b:number};queenGuard:{w:number;b:number};nextQueenCaptureBonus:{w:boolean;b:boolean};resolve:{w:number;b:number};lastSkill:string};
export function createBattleState(enabled=false):BattleModeState{return {enabled,energy:{w:3,b:3},queenGuard:{w:0,b:0},nextQueenCaptureBonus:{w:false,b:false},resolve:{w:0,b:0},lastSkill:''};}
export function gainBattleEnergy(state:BattleModeState,side:'w'|'b',amount=1):BattleModeState{return {...state,energy:{...state.energy,[side]:Math.min(5,state.energy[side]+Math.max(0,amount))}};}
export function activateQueenSkill(state:BattleModeState,side:'w'|'b',hero:QueenHero):{state:BattleModeState;ok:boolean;message:string}{
 if(!state.enabled)return {state,ok:false,message:'Battle Mode is not active.'};
 const cost=hero.id==='saitama'?3:2;
 if(state.energy[side]<cost)return {state,ok:false,message:`Need ${cost} energy to use ${hero.skill}.`};
 const next={...state,energy:{...state.energy,[side]:state.energy[side]-cost},queenGuard:{...state.queenGuard},nextQueenCaptureBonus:{...state.nextQueenCaptureBonus},lastSkill:hero.skill};
 if(hero.id==='saitama')next.nextQueenCaptureBonus[side]=true;
 else next.queenGuard[side]=Math.max(next.queenGuard[side],1);
 return {state:next,ok:true,message:hero.id==='saitama'?hero.skill+' activated — your next Queen capture gains bonus energy.':hero.skill+' activated — Queen guard online for one enemy capture.'};
}
export function blockGuardedQueenCapture(state:BattleModeState,defender:'w'|'b'): {state:BattleModeState;blocked:boolean}{
 if(!state.enabled||state.queenGuard[defender]===0)return {state,blocked:false};
 return {state,blocked:true};
}
export function onQueenCapture(state:BattleModeState,side:'w'|'b'):BattleModeState{
 const bonus=state.nextQueenCaptureBonus[side]?2:1;
 return {...gainBattleEnergy(state,side,bonus),nextQueenCaptureBonus:{...state.nextQueenCaptureBonus,[side]:false}};
}
export function applyQueenPassive(state:BattleModeState,hero:QueenHero,mover:'w'|'b',movedPiece:string,capturedPiece?:string,threatenedSide?:'w'|'b'):BattleModeState{
 if(!state.enabled)return state;
 const next={...state,queenGuard:{...state.queenGuard,[mover==='w'?'b':'w']:0}};
 if(hero.id==='mahoraga'&&threatenedSide)return gainBattleEnergy(next,threatenedSide,1);
 if(hero.id==='saitama'&&movedPiece==='q'&&capturedPiece){const amount=state.nextQueenCaptureBonus[mover]?4:2;return {...gainBattleEnergy(next,mover,amount),nextQueenCaptureBonus:{...next.nextQueenCaptureBonus,[mover]:false}};}
 if(hero.id==='motoko'&&movedPiece==='q')return gainBattleEnergy(next,mover,1);
 if(hero.id==='griffith'&&movedPiece==='q'&&capturedPiece==='q')return gainBattleEnergy(next,mover,2);
 if(hero.id==='frieren'&&movedPiece!=='q')return gainBattleEnergy(state,mover,1);
 if(hero.id==='nezuko'&&capturedPiece==='p')return gainBattleEnergy(next,mover==='w'?'b':'w',1);
 return next;
}
