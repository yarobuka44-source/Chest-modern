import type { ChessStyle } from '../styles/types';
export type AbilityState={charged:boolean;uses:number;lastUsed:string};
export function createAbilityState():AbilityState{return {charged:false,uses:0,lastUsed:''};}
export function activateStyleAbility(style:ChessStyle,state:AbilityState):AbilityState{
 return {...state,charged:true,uses:state.uses+1,lastUsed:style.name};
}
export function consumeCaptureCharge(state:AbilityState):{state:AbilityState;empowered:boolean}{
 if(!state.charged)return {state,empowered:false};
 return {state:{...state,charged:false},empowered:true};
}
export const pieceNames:Record<string,string>={k:'King',q:'Queen',r:'Rook',b:'Bishop',n:'Knight',p:'Pawn'};
