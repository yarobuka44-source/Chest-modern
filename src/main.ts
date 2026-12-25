import { Chess, type Square } from 'chess.js';
import './style.css';
const game=new Chess(), app=document.querySelector<HTMLDivElement>('#app')!;
let selected:Square|null=null, targets:Square[]=[], last:{from:Square;to:Square}|null=null, message='', flipped=false;
const files='abcdefgh', glyph:Record<string,string>={wk:'♔',wq:'♕',wr:'♖',wb:'♗',wn:'♘',wp:'♙',bk:'♚',bq:'♛',br:'♜',bb:'♝',bn:'♞',bp:'♟'};
function sq(r:number,c:number):Square{return `${files[c]}${8-r}` as Square}
function render(){
 const board=game.board(), turn=game.turn()==='w'?'White':'Black';
 const status=game.isCheckmate()?`Checkmate — ${turn==='White'?'Black':'White'} wins`:game.isDraw()?'Draw':game.isCheck()?`${turn} is in check!`:`${turn} to move`;
 const rows=flipped?[...board].reverse().map(x=>[...x].reverse()):board;
 app.innerHTML=`<main class="shell"><header class="top"><div class="mark">Y</div><div><small>MULTIVERSE CHESS</small><h1>YARO <b>CHESS</b></h1></div><label>● PROTOTYPE</label></header>
 <section class="hero"><small>STYLE COLLECTION · 001</small><h2>Demon Slayer <em>Style</em></h2><p>Traditional chess silhouettes. Breathing-inspired details. A different arena for every style.</p></section>
 <section class="arena"><div class="arenahead"><span>WATER · FLAME · THUNDER</span><span>CLASSIC RULESET</span></div><div class="frame"><div class="board">${rows.map((rank,r)=>rank.map((piece,c)=>{const s=sq(flipped?7-r:r,flipped?7-c:c),light=((flipped?7-r:r)+(flipped?7-c:c))%2===0,sel=selected===s,t=targets.includes(s),lm=last?.from===s||last?.to===s,key=piece?piece.color+piece.type:'';return `<button class="cell ${light?'light':'dark'} ${sel?'selected':''} ${lm?'last':''}" data-s="${s}" aria-label="${s}">${piece?`<span class="piece ${piece.color==='w'?'white':'black'}">${glyph[key]}</span>`:''}${t&&!piece?'<i class="dot"></i>':''}${t&&piece?'<i class="ring"></i>':''}${c===0?`<small class="rank">${flipped?r+1:8-r}</small>`:''}${r===7?`<small class="file">${files[flipped?7-c:c]}</small>`:''}</button>`}).join('')).join('')}</div></div>
 <div class="status"><i></i><strong>${status}</strong><span>${game.history().length} half-moves</span></div>${message?`<div class="toast">${message}</div>`:''}</section>
 <nav><button id="new" class="primary">New game</button><button id="undo" ${game.history().length?'':'disabled'}>Undo</button><button id="flip">Flip board</button></nav>
 <aside><div>水</div><section><b>Style prototype</b><p>Next: distinct piece ornaments, active/passive abilities, cinematic captures, and a dedicated Japanese-inspired arena.</p></section></aside><footer>YARO CHESS · EARLY PLAYABLE PROTOTYPE</footer></main>`;
 app.querySelectorAll<HTMLButtonElement>('.cell').forEach(b=>b.onclick=()=>move(b.dataset.s as Square));
 app.querySelector('#new')!.addEventListener('click',()=>{game.reset();selected=null;targets=[];last=null;message='';render()});
 app.querySelector('#undo')!.addEventListener('click',()=>{game.undo();selected=null;targets=[];last=null;message='';render()});
 app.querySelector('#flip')!.addEventListener('click',()=>{flipped=!flipped;render()});
}
function move(s:Square){
 if(selected&&targets.includes(s)){const moving=game.get(selected),captured=game.get(s),res=game.move({from:selected,to:s,promotion:'q'});if(res){last={from:selected,to:s};message=captured?`✦ Capture! ${moving?.color==='w'?'White':'Black'} takes ${captured.type.toUpperCase()} — combat effect preview`:'';selected=null;targets=[];render();return}}
 const p=game.get(s);if(p&&p.color===game.turn()){selected=s;targets=game.moves({square:s,verbose:true}).map(m=>m.to)}else{selected=null;targets=[]}message='';render();
}
render();
