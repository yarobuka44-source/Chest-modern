import { Chess, type Move } from 'chess.js';

export type BotDifficulty = 'easy' | 'normal' | 'hard';
export type BotMove = { from: string; to: string; promotion?: string };
const values: Record<string, number> = { p: 100, n: 320, b: 335, r: 500, q: 900, k: 20000 };
const table = (game: Chess, color: 'w'|'b') => {
  let score = 0;
  const board = game.board();
  for (let r=0;r<8;r++) for (let c=0;c<8;c++) {
    const p=board[r][c]; if(!p) continue;
    const sign=p.color===color?1:-1;
    const center=3.5-(Math.abs(3.5-r)+Math.abs(3.5-c))/2;
    const advancement=p.type==='p'?(p.color==='w'?6-r:r-1):0;
    score += sign*(values[p.type]+center*(p.type==='k'?-2: p.type==='p'?7:3)+advancement*5);
  }
  if(game.isCheckmate()) return game.turn()===color?-100000:100000;
  if(game.isDraw()) return 0;
  return score;
};
export function evaluatePosition(fen:string,perspective:'w'|'b'):number { try { return table(new Chess(fen),perspective); } catch { return 0; } }
function ordered(moves: Move[]): Move[] {
  return [...moves].sort((a,b)=>{
    const value=(m:Move)=> (m.captured?10*values[m.captured]-values[m.piece]:0)+(m.promotion?values[m.promotion]:0)+(m.san.includes('+')?35:0)+(m.san.includes('#')?100000:0);
    return value(b)-value(a);
  });
}
function quiescence(game:Chess,alpha:number,beta:number,perspective:'w'|'b',maximizing:boolean,remaining=4):number {
  const stand=table(game,perspective);
  if(game.isGameOver()||remaining<=0) return stand;
  const inCheck=game.isCheck();
  if(!inCheck){
    if(maximizing){if(stand>=beta)return beta;alpha=Math.max(alpha,stand)}
    else{if(stand<=alpha)return alpha;beta=Math.min(beta,stand)}
  }
  let moves=ordered(game.moves({verbose:true}));
  if(!inCheck)moves=moves.filter(move=>!!move.captured||!!move.promotion);
  if(!moves.length)return stand;
  if(maximizing){
    let best=inCheck?-Infinity:stand;
    for(const move of moves){game.move(move);const score=quiescence(game,alpha,beta,perspective,false,remaining-1);game.undo();best=Math.max(best,score);alpha=Math.max(alpha,best);if(beta<=alpha)break;}
    return best;
  }
  let best=inCheck?Infinity:stand;
  for(const move of moves){game.move(move);const score=quiescence(game,alpha,beta,perspective,true,remaining-1);game.undo();best=Math.min(best,score);beta=Math.min(beta,best);if(beta<=alpha)break;}
  return best;
}
function search(game:Chess,depth:number,alpha:number,beta:number,perspective:'w'|'b',maximizing:boolean):number {
  if(game.isGameOver()) return table(game,perspective);
  if(depth===0) return quiescence(game,alpha,beta,perspective,maximizing);
  const moves=ordered(game.moves({verbose:true}));
  if(maximizing){
    let best=-Infinity;
    for(const move of moves){game.move(move);const score=search(game,depth-1,alpha,beta,perspective,false);game.undo();best=Math.max(best,score);alpha=Math.max(alpha,best);if(beta<=alpha)break;}
    return best;
  }
  let best=Infinity;
  for(const move of moves){game.move(move);const score=search(game,depth-1,alpha,beta,perspective,true);game.undo();best=Math.min(best,score);beta=Math.min(beta,best);if(beta<=alpha)break;}
  return best;
}
export function chooseBotMove(fen:string,difficulty:BotDifficulty='normal'):BotMove|null {
  const game=new Chess(fen); if(game.isGameOver()) return null;
  const color=game.turn(); const depth=difficulty==='easy'?1:difficulty==='hard'?3:2;
  const moves=ordered(game.moves({verbose:true})); let best=-Infinity; let choices:Move[]=[];
  for(const move of moves){
    game.move(move);
    const score=search(game,depth-1,-Infinity,Infinity,color,false);
    game.undo();
    if(score>best){best=score;choices=[move]}else if(score===best)choices.push(move);
  }
  if(!choices.length)return null;
  const move=choices[Math.floor(Math.random()*choices.length)];
  return {from:move.from,to:move.to,...(move.promotion?{promotion:move.promotion}:{})};
}
