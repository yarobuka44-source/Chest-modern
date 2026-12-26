export type GameStatusFlags={
  checkmate:boolean;
  winner:'White'|'Black';
  stalemate:boolean;
  insufficientMaterial:boolean;
  threefoldRepetition:boolean;
  fiftyMoveRule:boolean;
  inCheck:boolean;
  turn:'White'|'Black';
};

export function describeGameStatus(state:GameStatusFlags):string{
  if(state.checkmate)return `Checkmate — ${state.winner} wins`;
  if(state.stalemate)return 'Draw — stalemate';
  if(state.insufficientMaterial)return 'Draw — insufficient material';
  if(state.threefoldRepetition)return 'Draw — threefold repetition';
  if(state.fiftyMoveRule)return 'Draw — fifty-move rule';
  if(state.inCheck)return `${state.turn} is in check`;
  return `${state.turn} to move`;
}
