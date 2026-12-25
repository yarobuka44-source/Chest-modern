export type CombatEffect={kind:'capture';empowered:boolean;piece:string;style:string;detail:string};
export function describeCapture(effect:CombatEffect):string{
 return effect.empowered? `${effect.style} ability amplified the capture — ${effect.piece} removed. ${effect.detail}`:`${effect.piece} captured — ${effect.detail}`;
}
