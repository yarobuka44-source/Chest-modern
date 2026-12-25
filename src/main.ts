import { Chess, type Square } from 'chess.js';
import './style.css';
import { styles,getStyle } from './styles/catalog';
import type { PieceCode } from './styles/types';
import { activateStyleAbility,consumeCaptureCharge,createAbilityState,pieceNames } from './engine/abilities';
import { describeCapture } from './engine/effects';
import type { ChessStyle } from './styles/types';
const game=new Chess(),app=document.querySelector<HTMLDivElement>('#app');
if(!app)throw new Error('YARO CHESS app root is missing');
let selected:Square|null=null,targets:Square[]=[],last:{from:Square;to:Square}|null=null,lastCapture=false,flipped=false,styleId='demon-slayer',ability=createAbilityState(),notice='',effectClass='';
const files='abcdefgh',glyph:Record<string,string>={wk:'♔',wq:'♕',wr:'♖',wb:'♗',wn:'♘',wp:'♙',bk:'♚',bq:'♛',br:'♜',bb:'♝',bn:'♞',bp:'♟'};
const STORAGE_KEY='yaro-chess-save-v1';
try{const saved=localStorage.getItem(STORAGE_KEY);if(saved){const data=JSON.parse(saved) as {pgn?:string;styleId?:string};if(data.pgn)game.loadPgn(data.pgn);if(data.styleId)styleId=getStyle(data.styleId).id}}catch{try{localStorage.removeItem(STORAGE_KEY)}catch{}}
const saveGame=()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify({pgn:game.pgn(),styleId}))}catch{}};
const current=():ChessStyle=>getStyle(styleId),square=(r:number,c:number):Square=>`${files[c]}${8-r}` as Square;
function render(){
 const style=current(),board=game.board(),turn=game.turn()==='w'?'White':'Black',status=game.isCheckmate()?`Checkmate — ${turn==='White'?'Black':'White'} wins`:game.isDraw()?'Draw':game.isCheck()?`${turn} is in check!`:`${turn} to move`,rows=flipped?[...board].reverse().map(row=>[...row].reverse()):board;
 app.innerHTML=`<main class="shell" data-style="${style.id}" style="--accent:${style.accent};--accent-soft:${style.accentSoft};--light:${style.boardLight};--dark:${style.boardDark};--frame:${style.frame};--surface:${style.surface}">
 <header class="top"><div class="brand-mark">Y</div><div><small>MULTIVERSE CHESS</small><h1>YARO <b>CHESS</b></h1></div><span class="online">● LOCAL PLAY</span></header>
 <section class="intro"><div><small>STYLE COLLECTION · ${String(styles.findIndex(s=>s.id===style.id)+1).padStart(2,'0')}</small><h2>${style.name}</h2><p>${style.subtitle}</p></div><select id="style-select" aria-label="Choose chess style">${styles.map(s=>`<option value="${s.id}" ${s.id===style.id?'selected':''}>${s.name}</option>`).join('')}</select></section>
 <section class="arena"><div class="arena-scene"><div class="scene-copy"><small>ARENA · ${style.arena.toUpperCase()}</small><span>${style.atmosphere}</span></div><div class="scene-motif">${style.motif}</div></div><div class="arena-head"><span>CLASSIC CHESS RULES</span><span>TURN · ${game.history().length+1}</span></div>
 <div class="frame"><div class="board">${rows.map((rank,r)=>rank.map((piece,c)=>{const s=square(flipped?7-r:r,flipped?7-c:c),light=((flipped?7-r:r)+(flipped?7-c:c))%2===0,sel=selected===s,t=targets.includes(s),lm=last?.from===s||last?.to===s,key=piece?piece.color+piece.type:'';return `<button class="cell ${light?'light':'dark'} ${sel?'selected':''} ${lm?'last':''} ${lastCapture&&last?.to===s?'capture-hit '+(effectClass==='empowered'?'empowered-hit':''):''}" data-s="${s}" aria-label="${s}">${piece?`<span class="piece piece-${piece.type} ${piece.color==='w'?'white':'black'}" title="${pieceNames[piece.type]} · ${style.pieces[piece.type].detail}">${glyph[key]}</span>`:''}${t&&!piece?'<i class="dot"></i>':''}${t&&piece?'<i class="ring"></i>':''}${c===0?`<small class="rank">${flipped?r+1:8-r}</small>`:''}${r===7?`<small class="file">${files[flipped?7-c:c]}</small>`:''}</button>`}).join('')).join('')}</div></div>
 <div class="status"><i></i><strong>${status}</strong><span>${Math.ceil(game.history().length/2)} moves</span></div>${notice?`<div class="toast ${effectClass}">${notice}</div>`:''}</section>
 <section class="controls"><button id="new" class="primary">New game</button><button id="undo" ${game.history().length?'':'disabled'}>Undo</button><button id="flip">Flip board</button><button id="export">Export PGN</button><button id="import">Import PGN</button></section>
 <section class="ability-panel"><div class="ability-symbol">✧</div><div class="ability-copy"><small>STYLE ABILITY · ${style.name.toUpperCase()}</small><b>${ability.charged?'ABILITY CHARGED':'Passive · '+style.pieces[ability.piece].passive}</b><p>${style.pieces[ability.piece].active}</p></div><select id="ability-piece" aria-label="Choose ability piece"><option value="k">King</option><option value="q">Queen</option><option value="r">Rook</option><option value="b">Bishop</option><option value="n">Knight</option><option value="p">Pawn</option></select><button id="ability" class="ability-button" ${ability.charged?'disabled':''}>${ability.charged?'READY':'CHARGE'}</button></section>
 <section class="piece-gallery"><div class="section-heading"><small>THE SIX FORMS</small><span>STYLE MATERIALS & DETAILS</span></div><div class="piece-grid">${(['k','q','r','b','n','p'] as const).map(code=>`<article><span>${glyph['w'+code]}</span><b>${pieceNames[code]}</b><small>${style.pieces[code].detail}</small></article>`).join('')}</div></section><footer>YARO CHESS · ${style.arena.toUpperCase()} · ORIGINAL STYLE SYSTEM</footer></main>`;
 app.querySelectorAll<HTMLButtonElement>('.cell').forEach(b=>b.onclick=()=>move(b.dataset.s as Square));
 app.querySelector<HTMLSelectElement>('#style-select')!.onchange=e=>{styleId=(e.currentTarget as HTMLSelectElement).value;notice='Style changed. Board rules remain classic chess.';effectClass='';render()};
 app.querySelector('#new')!.addEventListener('click',()=>{game.reset();selected=null;targets=[];last=null;lastCapture=false;ability=createAbilityState();notice='New game started.';effectClass='';render()});
 app.querySelector('#undo')!.addEventListener('click',()=>{game.undo();selected=null;targets=[];last=null;lastCapture=false;notice='Last move undone.';effectClass='';render()});
 app.querySelector('#flip')!.addEventListener('click',()=>{flipped=!flipped;render()});
 app.querySelector('#export')!.addEventListener('click',()=>{const blob=new Blob([game.pgn()||''],{type:'application/x-chess-pgn'});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='yaro-chess.pgn';link.click();URL.revokeObjectURL(url)});
 app.querySelector('#import')!.addEventListener('click',()=>{const input=document.createElement('input');input.type='file';input.accept='.pgn,text/plain';input.onchange=async()=>{const file=input.files?.[0];if(!file)return;try{game.reset();game.loadPgn(await file.text());selected=null;targets=[];last=null;lastCapture=false;notice='PGN imported.';effectClass=''}catch{notice='Could not read this PGN file.'}render()};input.click()});
 const abilitySelect=app.querySelector<HTMLSelectElement>('#ability-piece')!;abilitySelect.value=ability.piece;abilitySelect.onchange=()=>{ability={...ability,piece:abilitySelect.value as PieceCode};render()};
 app.querySelector('#ability')!.addEventListener('click',()=>{ability=activateStyleAbility(style,ability,ability.piece);notice=`${style.name}: ability charged for your next capture.`;effectClass='';render()});
 saveGame();
}
function move(to:Square){
 if(selected&&targets.includes(to)){const captured=game.get(to),moving=game.get(selected);let promotion:'q'|'r'|'b'|'n'='q';if(moving?.type==='p'&&(to[1]==='8'||to[1]==='1')){const answer=window.prompt('Promote pawn to Q (Queen), R (Rook), B (Bishop), or N (Knight):','Q');if(answer===null)return;const choice=answer.trim().toLowerCase();promotion=(['q','r','b','n'].includes(choice)?choice:'q') as 'q'|'r'|'b'|'n'}const result=game.move({from:selected,to,promotion});if(result){last={from:selected,to};lastCapture=!!captured;if(captured){const consumed=consumeCaptureCharge(ability);ability=consumed.state;notice=describeCapture({kind:'capture',empowered:consumed.empowered,piece:pieceNames[captured.type],style:styleId});effectClass=consumed.empowered?'empowered':'capture'}else{notice='Move completed.';effectClass=''}selected=null;targets=[];render();return}}
 const piece=game.get(to);if(piece&&piece.color===game.turn()){selected=to;targets=game.moves({square:to,verbose:true}).map(m=>m.to)}else{selected=null;targets=[]}notice='';effectClass='';lastCapture=false;render();
}
render();
