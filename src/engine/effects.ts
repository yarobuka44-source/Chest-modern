export type CombatEffect={kind:'capture';empowered:boolean;piece:string;style:string};
export function describeCapture(effect:CombatEffect):string{
 return effect.empowered? `Style ability amplified the capture — ${effect.piece} removed.`:`${effect.piece} captured.`;
}
