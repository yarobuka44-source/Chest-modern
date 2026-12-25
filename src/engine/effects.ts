export type CombatEffect={kind:'capture';empowered:boolean;piece:string;style:string};
export function describeCapture(effect:CombatEffect):string{
 return effect.empowered? `${effect.style} ability amplified the capture — ${effect.piece} removed.`:`${effect.piece} captured — ${effect.style} capture effect.`;
}
