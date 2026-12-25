import type { ChessStyle,PieceCode } from '../styles/types';
export type AbilityState={charged:boolean;uses:number;lastUsed:string;piece:PieceCode};
export function createAbilityState():AbilityState{return {charged:false,uses:0,lastUsed:'',piece:'k'};}
export function activateStyleAbility(style:ChessStyle,state:AbilityState,piece:PieceCode=state.piece):AbilityState{return {...state,charged:true,uses:state.uses+1,lastUsed:style.name,piece};}
export function consumeCaptureCharge(state:AbilityState,capturingPiece?:PieceCode):{state:AbilityState;empowered:boolean}{if(!state.charged||(capturingPiece!==undefined&&capturingPiece!==state.piece))return {state,empowered:false};return {state:{...state,charged:false},empowered:true};}
export const pieceNames:Record<PieceCode,string>={k:'King',q:'Queen',r:'Rook',b:'Bishop',n:'Knight',p:'Pawn'};
