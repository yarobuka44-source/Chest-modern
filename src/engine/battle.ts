import type { QueenHero } from './queen-heroes';
export type BattleModeState={
 enabled:boolean;energy:{w:number;b:number};queenGuard:{w:number;b:number};
 nextQueenCaptureBonus:{w:boolean;b:boolean};nextQueenMoveBonus:{w:boolean;b:boolean};
 nextOtherMoveBonus:{w:boolean;b:boolean};nextPawnCaptureBonus:{w:boolean;b:boolean};
 guardEnergyBonus:{w:boolean;b:boolean};guardEnergyPaid:{w:boolean;b:boolean};
 resolve:{w:number;b:number};lastSkill:string
};
export function createBattleState(enabled=false):BattleModeState{return {
 enabled,energy:{w:3,b:3},queenGuard:{w:0,b:0},
 nextQueenCaptureBonus:{w:false,b:false},nextQueenMoveBonus:{w:false,b:false},
 nextOtherMoveBonus:{w:false,b:false},nextPawnCaptureBonus:{w:false,b:false},
 guardEnergyBonus:{w:false,b:false},guardEnergyPaid:{w:false,b:false},
 resolve:{w:0,b:0},lastSkill:''
};}
export function gainBattleEnergy(state:BattleModeState,side:'w'|'b',amount=1):BattleModeState{return {...state,energy:{...state.energy,[side]:Math.min(5,state.energy[side]+Math.max(0,amount))}};}
export function activateQueenSkill(state:BattleModeState,side:'w'|'b',hero:QueenHero):{state:BattleModeState;ok:boolean;message:string}{
 if(!state.enabled)return {state,ok:false,message:'Enable Battle Mode to use Queen skills.'};
 const cost=hero.id==='saitama'?3:2;
 if(state.energy[side]<cost)return {state,ok:false,message:`${hero.skill} requires ${cost} energy.`};
 const next={...state,energy:{...state.energy,[side]:state.energy[side]-cost},queenGuard:{...state.queenGuard},nextQueenCaptureBonus:{...state.nextQueenCaptureBonus},nextQueenMoveBonus:{...state.nextQueenMoveBonus},nextOtherMoveBonus:{...state.nextOtherMoveBonus},nextPawnCaptureBonus:{...state.nextPawnCaptureBonus},guardEnergyBonus:{...state.guardEnergyBonus},guardEnergyPaid:{...state.guardEnergyPaid},lastSkill:hero.skill};
 if(hero.id==='saitama')next.nextQueenCaptureBonus[side]=true;
 else if(hero.id==='motoko')next.nextQueenMoveBonus[side]=true;
 else if(hero.id==='frieren')next.nextOtherMoveBonus[side]=true;
 else if(hero.id==='nezuko')next.nextPawnCaptureBonus[side]=true;
 else {next.queenGuard[side]=Math.max(next.queenGuard[side],1);if(hero.id==='griffith')next.guardEnergyBonus[side]=true;}
 const message=hero.id==='saitama'?'Charged: your Queen's next capture gains a powerful impact.'
  :hero.id==='motoko'?'Overclock active: your next Queen move earns bonus Data.'
  :hero.id==='frieren'?'Spellcraft active: your next move with another piece earns bonus Arcane.'
  :hero.id==='nezuko'?'Crimson Bloom active: when you lose a Pawn, gain bonus Bloom.'
  :hero.id==='griffith'?'Eclipse active: your Queen's guard blocks one capture and restores Omen energy.'
  :'Adaptation Guard active: your Queen is protected from the next capture.';
 return {state:next,ok:true,message};
}
export function blockGuardedQueenCapture(state:BattleModeState,defender:'w'|'b'): {state:BattleModeState;blocked:boolean}{
 if(!state.enabled||state.queenGuard[defender]===0)return {state,blocked:false};
 const consumed={...state,queenGuard:{...state.queenGuard,[defender]:0},guardEnergyBonus:{...state.guardEnergyBonus,[defender]:false},guardEnergyPaid:{...state.guardEnergyPaid,[defender]:false}};
 if(state.guardEnergyBonus[defender]&&!state.guardEnergyPaid[defender])return {state:gainBattleEnergy(consumed,defender,1),blocked:true};
 return {state:consumed,blocked:true};
}
export function onQueenCapture(state:BattleModeState,side:'w'|'b'):BattleModeState{
 const bonus=state.nextQueenCaptureBonus[side]?2:1;
 return {...gainBattleEnergy(state,side,bonus),nextQueenCaptureBonus:{...state.nextQueenCaptureBonus,[side]:false}};
}
export function applyQueenPassive(state:BattleModeState,hero:QueenHero,mover:'w'|'b',movedPiece:string,capturedPiece?:string,threatenedSide?:'w'|'b'):BattleModeState{
 if(!state.enabled)return state;
 const defender=mover==='w'?'b':'w';
 const next={...state,queenGuard:{...state.queenGuard,[defender]:0},guardEnergyBonus:{...state.guardEnergyBonus,[defender]:false},guardEnergyPaid:{...state.guardEnergyPaid,[defender]:false}};
 if(hero.id==='mahoraga'&&threatenedSide)return gainBattleEnergy(next,threatenedSide,1);
 if(hero.id==='saitama'&&movedPiece==='q'&&capturedPiece){const amount=state.nextQueenCaptureBonus[mover]?4:2;return {...gainBattleEnergy(next,mover,amount),nextQueenCaptureBonus:{...next.nextQueenCaptureBonus,[mover]:false}};}
 if(hero.id==='motoko'&&movedPiece==='q'){const amount=state.nextQueenMoveBonus[mover]?3:1;return {...gainBattleEnergy(next,mover,amount),nextQueenMoveBonus:{...next.nextQueenMoveBonus,[mover]:false}};}
 if(hero.id==='griffith'&&movedPiece==='q'&&capturedPiece==='q')return gainBattleEnergy(next,mover,2);
 if(hero.id==='frieren'&&movedPiece!=='q'){const amount=state.nextOtherMoveBonus[mover]?3:1;return {...gainBattleEnergy(next,mover,amount),nextOtherMoveBonus:{...next.nextOtherMoveBonus,[mover]:false}};}
 if(hero.id==='nezuko'&&capturedPiece==='p'){const owner=mover==='w'?'b':'w';const amount=state.nextPawnCaptureBonus[owner]?3:1;return {...gainBattleEnergy(next,owner,amount),nextPawnCaptureBonus:{...next.nextPawnCaptureBonus,[owner]:false}};}
 return next;
}

export function isQueenSkillPending(state:BattleModeState,side:'w'|'b',hero:QueenHero):boolean{
 if(hero.id==='saitama')return state.nextQueenCaptureBonus[side];
 if(hero.id==='motoko')return state.nextQueenMoveBonus[side];
 if(hero.id==='frieren')return state.nextOtherMoveBonus[side];
 if(hero.id==='nezuko')return state.nextPawnCaptureBonus[side];
 return state.queenGuard[side]>0;
}
