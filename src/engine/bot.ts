import { Chess, type Move } from 'chess.js';

export type BotDifficulty = 'easy' | 'normal' | 'hard';
export type BotMove = { from: string; to: string; promotion?: string };
const values: Record<string, number> = { p: 100, n: 320, b: 335, r: 500, q: 900, k: 20000 };
const MATE = 100000;
const table = (game: Chess, color: 'w'|'b') => {
  let score = 0;
  const board = game.board();
  const pawns: Record<'w'|'b',number[]> = { w:Array(8).fill(0), b:Array(8).fill(0) };
  const pieces: Record<'w'|'b',number> = { w:0, b:0 };
  for (let r=0;r<8;r++) for (let c=0;c<8;c++) {
    const p=board[r][c]; if(!p) continue;
    const sign=p.color===color?1:-1;
    const relativeRank=p.color==='w'?7-r:r;
    const center=3.5-(Math.abs(3.5-r)+Math.abs(3.5-c))/2;
    const advancement=p.type==='p'?relativeRank-1:0;
    let positional=0;
    if(p.type==='p'){
      pawns[p.color][c]++;
      positional=advancement*8+center*5;
      const enemy=p.color==='w'?'b':'w';
      const passed=!board.some((rank,rr)=>rank.some((piece,cc)=>piece?.type==='p'&&piece.color===enemy&&Math.abs(cc-c)<=1&&(p.color==='w'?rr<r:rr>r)));
      if(passed)positional+=12+Math.max(0,advancement)*7;
    }else if(p.type==='n')positional=center*17;
    else if(p.type==='b')positional=center*10;
    else if(p.type==='r')positional+=(relativeRank===6?18:0);
    else if(p.type==='q')positional=center*4;
    else if(p.type==='k'){
      const shieldDirection=p.color==='w'?-1:1;
      let shield=0;
      for(let dc=-1;dc<=1;dc++){
        const pawnRow=r+shieldDirection, pawnCol=c+dc;
        if(pawnRow>=0&&pawnRow<8&&pawnCol>=0&&pawnCol<8&&board[pawnRow][pawnCol]?.type==='p'&&board[pawnRow][pawnCol]?.color===p.color)shield++;
      }
      positional+=shield*9-center*5;
    }
    if(p.type==='r'){
      const friendly=pawns[p.color][c], enemy=pawns[p.color==='w'?'b':'w'][c];
      // File occupancy is completed below after all pawns are counted.
      void friendly; void enemy;
    }
    score += sign*(values[p.type]+positional);
    pieces[p.color]++;
  }
  for(const side of ['w','b'] as const){
    const sign=side===color?1:-1;
    const bishops=board.flat().filter(piece=>piece?.type==='b'&&piece.color===side).length;
    if(bishops>=2)score+=sign*28;
    for(let file=0;file<8;file++){
      const count=pawns[side][file];
      if(count>1)score-=sign*(count-1)*12;
      if(count>0&&!pawns[side].some((n,index)=>n>0&&Math.abs(index-file)===1))score-=sign*14;
    }
    for(let r=0;r<8;r++)for(let c=0;c<8;c++){
      const piece=board[r][c];if(piece?.type!=='r'||piece.color!==side)continue;
      const own=pawns[side][c],enemy=pawns[side==='w'?'b':'w'][c];
      if(!own&&!enemy)score+=sign*18;
      else if(!own)score+=sign*9;
    }
  }
  return score;
};
export function evaluatePosition(fen:string,perspective:'w'|'b'):number {
  try {
    const game=new Chess(fen);
    if(game.isCheckmate()) return game.turn()===perspective?-MATE:MATE;
    if(game.isDraw()) return 0;
    return table(game,perspective);
  } catch { return 0; }
}
function moveValue(m:Move):number {
  return (m.captured?10*values[m.captured]-values[m.piece]:0)
    +(m.promotion?values[m.promotion]:0)
    +(m.san.includes('+')?35:0)+(m.san.includes('#')?MATE:0);
}
function ordered(moves:Move[]):Move[] {
  return [...moves].sort((a,b)=>moveValue(b)-moveValue(a));
}
type Budget={nodes:number;maxNodes:number;exhausted:boolean};
function visit(budget:Budget):boolean {
  budget.nodes++;
  if(budget.nodes>budget.maxNodes){budget.exhausted=true;return false;}
  return true;
}
function quiescence(game:Chess,alpha:number,beta:number,perspective:'w'|'b',maximizing:boolean,remaining:number,budget:Budget):number {
  if(game.isDraw())return 0;
  if(!visit(budget)) return table(game,perspective);
  const inCheck=game.isCheck();
  const stand=table(game,perspective);
  if(!inCheck){
    if(maximizing){if(stand>=beta)return beta;alpha=Math.max(alpha,stand);}
    else{if(stand<=alpha)return alpha;beta=Math.min(beta,stand);}
  }
  let moves=ordered(game.moves({verbose:true}));
  // At the quiescence horizon, never evaluate a checked king as if it could stand still.
  // Search one bounded layer of legal evasions; terminal checks and the node ceiling still apply.
  if(remaining<=0&&!inCheck)return stand;
  if(!moves.length)return inCheck?(maximizing?-MATE:MATE):0;
  if(remaining<=0&&inCheck){
    let best=maximizing?-Infinity:Infinity;
    for(const move of moves){
      if(!visit(budget))break;
      game.move(move);
      const score=game.isCheckmate()?(maximizing?MATE:-MATE):game.isDraw()?0:table(game,perspective);
      game.undo();
      best=maximizing?Math.max(best,score):Math.min(best,score);
    }
    return Number.isFinite(best)?best:stand;
  }
  if(!inCheck)moves=moves.filter(m=>!!m.captured||!!m.promotion);
  if(!moves.length)return stand;
  let best=maximizing?(inCheck?-Infinity:stand):(inCheck?Infinity:stand);
  for(const move of moves){
    if(budget.exhausted)break;
    game.move(move);
    const score=quiescence(game,alpha,beta,perspective,!maximizing,remaining-1,budget);
    game.undo();
    if(maximizing){best=Math.max(best,score);alpha=Math.max(alpha,best);}
    else{best=Math.min(best,score);beta=Math.min(beta,best);}
    if(beta<=alpha)break;
  }
  return best;
}
function search(game:Chess,depth:number,alpha:number,beta:number,perspective:'w'|'b',maximizing:boolean,budget:Budget):number {
  if(game.isDraw())return 0;
  if(!visit(budget))return table(game,perspective);
  const moves=ordered(game.moves({verbose:true}));
  if(!moves.length)return game.isCheck()?(maximizing?-MATE:MATE):0;
  if(depth===0)return quiescence(game,alpha,beta,perspective,maximizing,3,budget);
  let best=maximizing?-Infinity:Infinity;
  for(const move of moves){
    if(budget.exhausted)break;
    game.move(move);
    const score=search(game,depth-1,alpha,beta,perspective,!maximizing,budget);
    game.undo();
    if(maximizing){best=Math.max(best,score);alpha=Math.max(alpha,best);}
    else{best=Math.min(best,score);beta=Math.min(beta,best);}
    if(beta<=alpha)break;
  }
  return Number.isFinite(best)?best:table(game,perspective);
}
export function chooseBotMove(fen:string,difficulty:BotDifficulty='normal'):BotMove|null {
  const game=new Chess(fen);
  if(game.isGameOver())return null;
  const moves=ordered(game.moves({verbose:true}));
  if(!moves.length)return null;
  const color=game.turn();
  const depth=difficulty==='easy'?1:difficulty==='hard'?3:2;
  // A strict node ceiling keeps synchronous search responsive on low-memory phones.
  const budget:Budget={nodes:0,maxNodes:difficulty==='easy'?500:difficulty==='normal'?1800:4200,exhausted:false};
  let bestMove=moves[0];
  let bestScore=-Infinity;
  // Give every root candidate a fair share. A single forcing first move must not
  // consume the entire phone-safe budget and prevent the remaining moves being scored.
  const perMoveBudget=Math.max(1,Math.floor(budget.maxNodes/moves.length));
  for(const move of moves){
    const branchBudget:Budget={nodes:0,maxNodes:perMoveBudget,exhausted:false};
    game.move(move);
    // Carry the best root score into the opponent's window so alpha-beta can prune weaker candidates.
    const score=search(game,depth-1,bestScore,Infinity,color,false,branchBudget);
    game.undo();
    if(score>bestScore){bestScore=score;bestMove=move;}
  }
  return {from:bestMove.from,to:bestMove.to,...(bestMove.promotion?{promotion:bestMove.promotion}:{})};
}
