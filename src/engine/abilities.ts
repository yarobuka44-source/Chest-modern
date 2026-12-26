import type { ChessStyle,PieceCode } from '../styles/types';
export type AbilityState={charged:boolean;uses:number;lastUsed:string;piece:PieceCode;owner:'w'|'b'|null};
export function createAbilityState():AbilityState{return {charged:false,uses:0,lastUsed:'',piece:'k',owner:null};}
export function activateStyleAbility(style:ChessStyle,state:AbilityState,piece:PieceCode=state.piece,owner:'w'|'b'='w'):AbilityState{return {...state,charged:true,uses:state.uses+1,lastUsed:style.name,piece,owner};}
export function consumeCaptureCharge(state:AbilityState,capturingPiece?:PieceCode,capturingColor?:'w'|'b'): {state:AbilityState;empowered:boolean}{if(!state.charged||(capturingPiece!==undefined&&capturingPiece!==state.piece)||(capturingColor!==undefined&&state.owner!==null&&capturingColor!==state.owner))return {state,empowered:false};return {state:{...state,charged:false},empowered:true};}
export const pieceNames:Record<PieceCode,string>={k:'King',q:'Queen',r:'Rook',b:'Bishop',n:'Knight',p:'Pawn'};
export function applyCaptureAbilityPair(abilities:{w:AbilityState;b:AbilityState},side:'w'|'b',piece:PieceCode,captured:boolean):{w:AbilityState;b:AbilityState}{
 if(!captured)return abilities;
 const result=consumeCaptureCharge(abilities[side],piece,side);
 return result.empowered?{...abilities,[side]:result.state}:abilities;
}
