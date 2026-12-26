import { Chess, type Square } from 'chess.js';
import { chooseBotMove, evaluatePosition } from './bot';
export type MoveGrade = 'best' | 'good' | 'inaccuracy' | 'mistake' | 'blunder';
export type ReviewedMove = { ply:number; side:'w'|'b'; san:string; grade:MoveGrade; gap:number; note:string };
export type GameReview = { moves:ReviewedMove[]; analyzed:number; omitted:number; best:number; good:number; inaccuracies:number; mistakes:number; blunders:number };
export function analyzePgn(pgn:string,maxPlies=40):GameReview {
 const source=new Chess(); if(pgn.trim())source.loadPgn(pgn);
 const history=source.history({verbose:true}); const game=new Chess(); const moves:ReviewedMove[]=[];
 const limit=Number.isFinite(maxPlies)?Math.max(0,Math.min(40,Math.floor(maxPlies))):40;
 for(const [index,move] of history.slice(0,limit).entries()){
  const before=game.fen(),side=game.turn(); const suggested=chooseBotMove(before,'easy');
  const actual=game.move({from:move.from,to:move.to,...(move.promotion?{promotion:move.promotion}:{})}); if(!actual)continue;
  const actualScore=evaluatePosition(game.fen(),side); let bestScore=actualScore;
  if(suggested){const candidate=new Chess(before);candidate.move({from:suggested.from as Square,to:suggested.to as Square,...(suggested.promotion?{promotion:suggested.promotion as 'q'|'r'|'b'|'n'}:{})});bestScore=evaluatePosition(candidate.fen(),side)}
  const gap=Math.max(0,bestScore-actualScore);
  const grade:MoveGrade=actual.san.includes('#')?'best':gap>=350?'blunder':gap>=180?'mistake':gap>=85?'inaccuracy':gap<=20?'best':'good';
  const note=actual.san.includes('#')?'Checkmate.':actual.san.includes('+')?'Gives check.':actual.captured?'Capture: '+actual.captured.toUpperCase()+'.':actual.promotion?'Promotes to '+actual.promotion.toUpperCase()+'.':grade==='blunder'?'The quick engine found a much stronger alternative.':grade==='mistake'?'A stronger move was available.':grade==='inaccuracy'?'A small evaluation opportunity was missed.':grade==='best'?'Matches the quick engine preference.':'A reasonable move by the quick review.';
  moves.push({ply:index+1,side,san:actual.san,grade,gap:Math.round(gap),note});
 }
 const count=(grade:MoveGrade)=>moves.filter(move=>move.grade===grade).length;
 return {moves,analyzed:moves.length,omitted:Math.max(0,history.length-moves.length),best:count('best'),good:count('good'),inaccuracies:count('inaccuracy'),mistakes:count('mistake'),blunders:count('blunder')};
}
