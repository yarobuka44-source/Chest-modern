import { Chess, type Square } from 'chess.js';
import './style.css';
import { styles,getStyle } from './styles/catalog';
import type { PieceCode } from './styles/types';
import { activateStyleAbility,consumeCaptureCharge,createAbilityState,pieceNames } from './engine/abilities';
import type { AbilityState } from './engine/abilities';
import { describeCapture } from './engine/effects';
import { describeGameStatus } from './engine/game-status';
import type { ChessStyle } from './styles/types';
import { pieceSvg } from './styles/pieces';
import { chooseBotMove,type BotDifficulty } from './engine/bot';
import { getQueenHero } from './engine/queen-heroes';
import { activateQueenSkill,applyQueenPassive,blockGuardedQueenCapture,createBattleState } from './engine/battle';
import type { BattleModeState } from './engine/battle';
import { FriendRoom,type RoomMessage } from './online/room';
let game=new Chess();
const root=document.querySelector<HTMLDivElement>('#app') ?? (()=>{throw new Error('YARO CHESS app root is missing')})();
let selected:Square|null=null,targets:Square[]=[],last:{from:Square;to:Square}|null=null,lastCapture=false,flipped=false,styleId='demon-slayer',abilities={w:createAbilityState(),b:createAbilityState()},notice='',effectClass='',promotionPending=false;
let gameMode:'classic'|'battle'='classic',botLevel:'off'|BotDifficulty='off',battleState:BattleModeState=createBattleState(false),friendRoom:FriendRoom|null=null,onlineSide:'w'|'b'|null=null,roomStatus='offline',roomCode='',botThinking=false;
const abilityHistory:{w:AbilityState;b:AbilityState}[]=[];
const files='abcdefgh';
const STORAGE_KEY='yaro-chess-save-v1';
if('serviceWorker' in navigator && import.meta.env.PROD){window.addEventListener('load',()=>{void navigator.serviceWorker.register('/sw.js').catch(()=>{});},{once:true});}
const normalizeAbility=(value?:Partial<AbilityState>):AbilityState=>({charged:!!value?.charged,uses:Math.max(0,Number(value?.uses)||0),lastUsed:String(value?.lastUsed??''),piece:value?.piece&&['k','q','r','b','n','p'].includes(value.piece)?value.piece:'k',owner:value?.owner==='w'||value?.owner==='b'?value.owner:null});
try{const saved=localStorage.getItem(STORAGE_KEY);if(saved){const data=JSON.parse(saved) as {pgn?:string;styleId?:string;flipped?:boolean;ability?:Partial<AbilityState>;abilities?:Partial<Record<'w'|'b',Partial<AbilityState>>>;abilityHistory?:Partial<Record<'w'|'b',Partial<AbilityState>>>[];gameMode?:'classic'|'battle';battleState?:BattleModeState};const restoredGame=new Chess();if(data.pgn)restoredGame.loadPgn(data.pgn);game=restoredGame;if(data.styleId)styleId=getStyle(data.styleId).id;flipped=!!data.flipped;if(data.gameMode==='classic'||data.gameMode==='battle')gameMode=data.gameMode;if(data.battleState)battleState={...createBattleState(gameMode==='battle'),...data.battleState};if(data.abilities){abilities={w:normalizeAbility(data.abilities.w),b:normalizeAbility(data.abilities.b)}}else if(data.ability){const owner=data.ability.owner==='b'?'b':'w';abilities[owner]=normalizeAbility(data.ability)}if(Array.isArray(data.abilityHistory))abilityHistory.push(...data.abilityHistory.slice(-500).map(x=>({w:normalizeAbility(x?.w),b:normalizeAbility(x?.b)})))}}catch{game=new Chess();abilityHistory.length=0;abilities={w:createAbilityState(),b:createAbilityState()};try{localStorage.removeItem(STORAGE_KEY)}catch{}}
const saveGame=()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify({pgn:game.pgn(),styleId,flipped,abilities,abilityHistory,gameMode,battleState}))}catch{}};
const current=():ChessStyle=>getStyle(styleId),square=(r:number,c:number):Square=>`${files[c]}${8-r}` as Square;
function render(){
 const style=current(),hero=getQueenHero(style);document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute('content',style.surface);const board=game.board(),turn=game.turn()==='w'?'White':'Black',ability=abilities[game.turn()],checkSquare=game.isCheck()?game.board().flatMap((rank,r)=>rank.map((piece,c)=>piece?.type==='k'&&piece.color===game.turn()?square(r,c):null)).find(Boolean):null,status=describeGameStatus({checkmate:game.isCheckmate(),winner:turn==='White'?'Black':'White',stalemate:game.isStalemate(),insufficientMaterial:game.isInsufficientMaterial(),threefoldRepetition:game.isThreefoldRepetition(),fiftyMoveRule:game.isDrawByFiftyMoves(),inCheck:game.isCheck(),turn}),rows=flipped?[...board].reverse().map(row=>[...row].reverse()):board;
 root.innerHTML=`<main class="shell" data-mode="${gameMode}" data-style="${style.id}" style="--accent:${style.accent};--accent-soft:${style.accentSoft};--light:${style.boardLight};--dark:${style.boardDark};--frame:${style.frame};--surface:${style.surface}">
 <header class="top"><div class="brand-mark">Y</div><div><small>MULTIVERSE CHESS</small><h1>YARO <b>CHESS</b></h1></div><span class="online">● ${friendRoom?roomStatus.toUpperCase():botLevel!=='off'?'VS YARO BOT':'LOCAL PLAY'}</span></header>
 <section class="intro"><div><small>STYLE COLLECTION · ${String(styles.findIndex(s=>s.id===style.id)+1).padStart(2,'0')}</small><h2>${style.name}</h2><p>${style.subtitle}</p></div><select id="style-select" aria-label="Choose chess style" ${friendRoom?'disabled':''}>${styles.map(s=>`<option value="${s.id}" ${s.id===style.id?'selected':''}>${s.name}</option>`).join('')}</select></section>
 <section class="play-options"><label>GAME MODE<select id="game-mode" ${friendRoom&&onlineSide==='b'?'disabled':''}><option value="classic" ${gameMode==='classic'?'selected':''}>Classic Chess</option><option value="battle" ${gameMode==='battle'?'selected':''}>Battle Mode</option></select></label><label>BOT OPPONENT<select id="bot-level" ${friendRoom?'disabled':''}><option value="off" ${botLevel==='off'?'selected':''}>Off · Play together</option><option value="easy" ${botLevel==='easy'?'selected':''}>Easy</option><option value="normal" ${botLevel==='normal'?'selected':''}>Normal</option><option value="hard" ${botLevel==='hard'?'selected':''}>Hard</option></select></label><div class="friend-room"><small>PLAY WITH A FRIEND</small><div class="room-actions"><button id="room-create">Create room</button><input id="room-code" value="${roomCode}" placeholder="Paste friend's room code" aria-label="Friend room code"><button id="room-join">Join</button><button id="room-leave" ${friendRoom?'':'disabled'}>Leave</button></div><span class="room-status">${roomStatus==='waiting'?'Share your full room code with your friend.':roomStatus==='connected'?`Friend connected · you play ${onlineSide==='w'?'White':'Black'}.`:roomStatus==='ready'?'Ready to connect to a friend.':roomStatus==='connecting'?'Connecting to room service…':roomStatus==='not-found'?'Room not found. Check the full code.':roomStatus==='error'?'Room connection error.':'No friend room active.'}</span>${roomCode?`<button id="copy-room" class="copy-room">Copy room code</button>`:''}</div></section>
 <section class="arena"><div class="arena-scene" data-arena="${style.id}"><div class="scene-copy"><small>ARENA · ${style.arena.toUpperCase()}</small><span>${style.atmosphere}</span></div><div class="scene-motif">${style.motif}</div></div><div class="arena-head"><span>CLASSIC CHESS RULES</span><span>TURN · ${game.history().length+1}</span></div>
 <div class="frame"><div class="board ${gameMode==='battle'?'battle-board':''}" role="group" aria-label="Chess board">${rows.map((rank,r)=>rank.map((piece,c)=>{const s=square(flipped?7-r:r,flipped?7-c:c),light=((flipped?7-r:r)+(flipped?7-c:c))%2===0,sel=selected===s,t=targets.includes(s),lm=last?.from===s||last?.to===s;return `<button class="cell ${light?'light':'dark'} ${sel?'selected':''} ${lm?'last':''} ${checkSquare===s?'in-check':''} ${lastCapture&&last?.to===s?'capture-hit '+(effectClass.startsWith('empowered')?'empowered-hit '+effectClass.replace('empowered','').trim():''):''}" data-s="${s}" aria-pressed="${sel}" aria-label="${s} ${piece ? (piece.color==='w'?'White':'Black')+' '+pieceNames[piece.type] : 'empty'}${sel?', selected':''}${t?', legal move':''}">${piece?`<span class="piece piece-${piece.type} ${piece.color==='w'?'white':'black'} ${piece.color===game.turn()&&piece.type===ability.piece?'passive-active':''} ${piece.type==='q'?'queen-'+hero.id:''}" title="${piece.type==='q'?hero.name+' · ':''}${pieceNames[piece.type]} · ${style.pieces[piece.type].material} · ${style.pieces[piece.type].detail}">${pieceSvg(piece.type,style.id)}</span>`:''}${t&&!piece?'<i class="dot"></i>':''}${t&&piece?'<i class="ring"></i>':''}${c===0?`<small class="rank">${flipped?r+1:8-r}</small>`:''}${r===7?`<small class="file">${files[flipped?7-c:c]}</small>`:''}</button>`}).join('')).join('')}</div></div>
 <div class="status" role="status" aria-live="polite"><i></i><strong>${status}</strong><span>${Math.ceil(game.history().length/2)} moves</span></div><div class="move-history" aria-label="Move history" aria-live="polite">${game.history().length?game.history().map((move,index)=>`<span><b>${Math.floor(index/2)+1}${index%2===0?'.':'…'}</b> ${move}</span>`).join(''):'<small>Moves will appear here.</small>'}</div>${notice?`<div role="status" aria-live="polite" class="toast ${effectClass} effect-${style.id}">${notice}</div>`:''}</section>
 <section class="controls"><button id="new" class="primary" ${friendRoom&&onlineSide==='b'?'disabled':''}>New game</button><button id="undo" ${game.history().length&&!friendRoom?'':'disabled'}>Undo</button><button id="flip">Flip board</button><button id="export">Export PGN</button><button id="import" ${friendRoom?'disabled':''}>Import PGN</button></section>
 <section class="ability-panel"><div class="ability-symbol">✧</div><div class="ability-copy"><small>STYLE ABILITY · ${style.name.toUpperCase()}</small><b>${ability.charged?`ABILITY CHARGED · ${ability.owner==='w'?'WHITE':'BLACK'}`:'Passive · '+style.pieces[ability.piece].passive}</b><p>${style.pieces[ability.piece].active}</p><small class="ability-hint">Choose a piece · charge · capture with that piece to trigger its style effect. Visual only; classic rules stay unchanged.</small></div><select id="ability-piece" aria-label="Choose ability piece" ${ability.charged||game.isGameOver()||friendRoom?"disabled":""}><option value="k">King</option><option value="q">Queen</option><option value="r">Rook</option><option value="b">Bishop</option><option value="n">Knight</option><option value="p">Pawn</option></select><button id="ability" class="ability-button" ${ability.charged||game.isGameOver()?'disabled':''}>${ability.charged?'READY':game.isGameOver()?'FINISHED':'CHARGE'}</button></section>
 ${gameMode==='battle'?`<section class="hero-panel" data-hero="${hero.id}"><div class="hero-art" aria-hidden="true">✦</div><div><small>BATTLE QUEEN · ${style.name.toUpperCase()}</small><h3>${hero.name}</h3><b>${hero.epithet}</b><p><strong>Passive · ${hero.passive}</strong><br>${hero.passiveRule}</p><p><strong>Skill · ${hero.skill}</strong><br>${hero.skillRule}</p></div><button id="queen-skill" ${battleState.energy[game.turn()]<(hero.id==='saitama'?3:2)||game.isGameOver()||friendRoom&&onlineSide!==game.turn()?'disabled':''}>USE SKILL<br>${battleState.energy[game.turn()]} ENERGY</button></section>`:''}<section class="piece-gallery"><div class="section-heading"><small>THE SIX FORMS</small><span>STYLE MATERIALS & DETAILS</span></div><div class="piece-grid">${(['k','q','r','b','n','p'] as const).map(code=>`<article><span class="gallery-piece">${pieceSvg(code,style.id)}</span><b>${pieceNames[code]}</b><small>${style.pieces[code].detail}</small></article>`).join('')}</div></section><footer>YARO CHESS · ${style.arena.toUpperCase()} · ORIGINAL STYLE SYSTEM</footer></main>`;
 root.querySelectorAll<HTMLButtonElement>('.cell').forEach(b=>b.onclick=()=>move(b.dataset.s as Square));
 root.querySelector<HTMLSelectElement>('#style-select')!.onchange=e=>{styleId=(e.currentTarget as HTMLSelectElement).value;notice='Style changed. Board rules remain classic chess.';effectClass='';render()};
 root.querySelector('#new')!.addEventListener('click',()=>{game.reset();selected=null;targets=[];last=null;lastCapture=false;abilityHistory.length=0;abilities={w:createAbilityState(),b:createAbilityState()};battleState=createBattleState(gameMode==='battle');notice='New game started.';effectClass='';if(friendRoom&&onlineSide==='w')friendRoom.send({type:'reset',fen:game.fen(),pgn:game.pgn(),styleId,mode:gameMode});render()});
 root.querySelector('#undo')!.addEventListener('click',()=>{game.undo();abilities=abilityHistory.pop()??abilities;selected=null;targets=[];last=null;lastCapture=false;notice='Last move undone.';effectClass='';render()});
 root.querySelector('#flip')!.addEventListener('click',()=>{flipped=!flipped;render()});
 root.querySelector('#export')!.addEventListener('click',()=>{const blob=new Blob([game.pgn()||''],{type:'application/x-chess-pgn'});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='yaro-chess.pgn';link.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000)});
 root.querySelector('#import')!.addEventListener('click',()=>{const input=document.createElement('input');input.type='file';input.accept='.pgn,text/plain';input.onchange=async()=>{const file=input.files?.[0];if(!file)return;try{const candidate=new Chess();candidate.loadPgn(await file.text());game=candidate;abilityHistory.length=0;abilities={w:createAbilityState(),b:createAbilityState()};selected=null;targets=[];last=null;lastCapture=false;notice='PGN imported.';effectClass=''}catch{notice='Could not read this PGN file. Current game was kept.'}render()};input.click()});
 const abilitySelect=root.querySelector<HTMLSelectElement>('#ability-piece')!;abilitySelect.value=ability.piece;abilitySelect.onchange=()=>{if(abilities[game.turn()].charged||game.isGameOver())return;abilities[game.turn()]={...abilities[game.turn()],piece:abilitySelect.value as PieceCode};render()};
 root.querySelector('#ability')!.addEventListener('click',()=>{if(game.isGameOver()||abilities[game.turn()].charged)return;abilities[game.turn()]=activateStyleAbility(style,abilities[game.turn()],abilities[game.turn()].piece,game.turn());notice=`${style.name}: ability charged for your next capture.`;effectClass='ability-ready';render()});
 saveGame();
 const modeSelect=root.querySelector<HTMLSelectElement>('#game-mode')!;modeSelect.onchange=()=>{gameMode=modeSelect.value as 'classic'|'battle';battleState=createBattleState(gameMode==='battle');notice=gameMode==='battle'?'Battle Mode enabled. Queen skills can now block one capture.':'Classic Mode restored. Official chess rules only.';effectClass='';if(friendRoom)friendRoom.send({type:'hello',fen:game.fen(),pgn:game.pgn(),styleId,mode:gameMode,battle:battleState});render()};
 root.querySelector<HTMLSelectElement>('#bot-level')!.onchange=e=>{botLevel=(e.currentTarget as HTMLSelectElement).value as typeof botLevel;notice=botLevel==='off'?'Bot opponent disabled.':'Bot will play as Black.';render()};
 root.querySelector<HTMLButtonElement>('#room-create')!.onclick=()=>startFriendRoom('host','');
 root.querySelector<HTMLButtonElement>('#room-join')!.onclick=()=>startFriendRoom('guest',root.querySelector<HTMLInputElement>('#room-code')!.value);
 root.querySelector<HTMLButtonElement>('#room-leave')!.onclick=()=>{friendRoom?.close();friendRoom=null;onlineSide=null;roomStatus='offline';roomCode='';render()};
 root.querySelector<HTMLButtonElement>('#copy-room')?.addEventListener('click',()=>{void navigator.clipboard?.writeText(roomCode)});
 root.querySelector<HTMLButtonElement>('#queen-skill')?.addEventListener('click',()=>{const result=activateQueenSkill(battleState,game.turn(),hero);battleState=result.state;notice=result.message;effectClass=result.ok?'ability-ready':'';if(result.ok&&friendRoom)friendRoom.send({type:'hello',fen:game.fen(),pgn:game.pgn(),styleId,mode:gameMode,battle:battleState});render()});
}
function startFriendRoom(role:'host'|'guest',code:string){
 if(role==='guest'&&!code.trim()){notice='Enter your friend’s full room code first.';roomStatus='error';render();return}
 friendRoom?.close();friendRoom=new FriendRoom();onlineSide=role==='host'?'w':'b';botLevel='off';roomStatus='connecting';roomCode='';render();
 friendRoom.onState(state=>{roomStatus=state.status;if(state.code&&role==='host'&&state.status==='waiting')roomCode=state.code;if(state.status==='waiting')notice='Room created. Share the full room code with your friend.';if(state.status==='connected'&&role==='host')friendRoom?.send({type:'hello',fen:game.fen(),pgn:game.pgn(),styleId,mode:gameMode,battle:battleState});render()});
 friendRoom.onMessage((message:RoomMessage)=>{if(message.type==='hello'){try{if(message.pgn)game.loadPgn(message.pgn);else game.load(message.fen);if(role==='guest'){gameMode=message.mode;styleId=getStyle(message.styleId).id;notice='Connected to your friend’s game.'}if(message.battle)battleState=message.battle;render()}catch{notice='Could not sync the friend game.';render()}}else if(message.type==='move'){try{const target=game.get(message.to as Square);if(gameMode==='battle'&&target?.type==='q'&&game.moves({verbose:true}).length>1){const guard=blockGuardedQueenCapture(battleState,target.color);if(guard.blocked){battleState=guard.state;friendRoom?.send({type:'hello',fen:game.fen(),pgn:game.pgn(),styleId,mode:gameMode,battle:battleState});notice='QUEEN GUARD · your skill blocked the capture.';effectClass='empowered';render();return}}if(message.pgn)game.loadPgn(message.pgn);else game.load(message.fen);if(message.battle)battleState=message.battle;gameMode=message.mode;styleId=getStyle(message.styleId).id;last={from:message.from as Square,to:message.to as Square};lastCapture=message.capture;notice='Friend moved.';effectClass='capture';render()}catch{notice='Received an invalid game position.';render()}}else if(message.type==='reset'){try{if(message.pgn)game.loadPgn(message.pgn);else game.reset();gameMode=message.mode;styleId=getStyle(message.styleId).id;battleState=createBattleState(gameMode==='battle');render()}catch{}}});
 if(role==='host')friendRoom.createRoom();else friendRoom.joinRoom(code);
}
function queueBotMove(){
 if(botThinking||botLevel==='off'||game.turn()!=='b'||game.isGameOver()||friendRoom)return;
 botThinking=true;notice='YARO BOT is thinking…';render();
 window.setTimeout(()=>{
  try{
   const botHero=getQueenHero(current());
   if(gameMode==='battle'){
    const queenSquare=game.board().flatMap((rank,r)=>rank.map((piece,c)=>piece?.type==='q'&&piece.color==='b'?square(r,c):null)).find(Boolean);
    if(queenSquare&&game.isAttacked(queenSquare,'w')&&battleState.energy.b>=(botHero.id==='saitama'?3:2)){
     battleState=activateQueenSkill(battleState,'b',botHero).state;
    }
   }
   let move=chooseBotMove(game.fen(),botLevel==='off'?'normal':botLevel);
   if(move){
    const target=game.get(move.to as Square);
    if(gameMode==='battle'&&target?.type==='q'&&battleState.queenGuard[target.color]>0&&game.moves({verbose:true}).length>1){
     const guard=blockGuardedQueenCapture(battleState,target.color);
     if(guard.blocked){
      battleState=guard.state;
      const alternative=game.moves({verbose:true}).find(candidate=>{const piece=game.get(candidate.to);return !(piece?.type==='q'&&battleState.queenGuard[piece.color]>0)});
      if(alternative)move={from:alternative.from,to:alternative.to,...(alternative.promotion?{promotion:alternative.promotion}:{})};
     }
    }
    const moving=game.get(move.from as Square),captured=game.get(move.to as Square),botCharged=gameMode==='battle'&&moving?.type==='q'&&battleState.nextQueenCaptureBonus.b;
    const result=game.move(move);
    if(moving&&gameMode==='battle'){
     const defender='w' as const;
     const queen=game.board().flatMap((rank,r)=>rank.map((piece,c)=>piece?.type==='q'&&piece.color===defender?square(r,c):null)).find(Boolean);
     const threatened=queen&&game.isAttacked(queen,'b')?defender:undefined;
     battleState=applyQueenPassive(battleState,hero,'b',moving.type,result.captured??captured?.type,threatened);
    }
    notice=result.captured?describeCapture({kind:'capture',empowered:!!botCharged,piece:pieceNames[result.captured],style:current().name,detail:current().capture}):'YARO BOT moved.';
    effectClass=result.captured?(botCharged?'empowered ability-q':'capture'):'';
    selected=null;targets=[];last={from:move.from as Square,to:move.to as Square};lastCapture=!!result.captured;
   }
  }catch{notice='YARO BOT could not complete its move.'}
  botThinking=false;render();
 },180);
}
function choosePromotion():Promise<'q'|'r'|'b'|'n'|null>{
 return new Promise(resolve=>{
  const dialog=document.createElement('dialog');
  dialog.className='promotion-dialog';dialog.style.setProperty('--accent',current().accent);dialog.style.setProperty('--accent-soft',current().accentSoft);
  dialog.setAttribute('aria-labelledby','promotion-title');
  dialog.innerHTML='<h2 id="promotion-title">Promote your pawn</h2><p>Choose the new piece.</p><div class="promotion-options"><button data-promotion="q" autofocus>♕<span>Queen</span></button><button data-promotion="r">♖<span>Rook</span></button><button data-promotion="b">♗<span>Bishop</span></button><button data-promotion="n">♘<span>Knight</span></button></div><button class="promotion-cancel">Cancel</button>';
  const finish=(choice:'q'|'r'|'b'|'n'|null)=>{if(dialog.open)dialog.close();dialog.remove();resolve(choice)};
  dialog.addEventListener('click',event=>{const target=event.target as HTMLElement;const option=target.closest<HTMLButtonElement>('[data-promotion]');if(option)finish(option.dataset.promotion as 'q'|'r'|'b'|'n');if(target.closest('.promotion-cancel'))finish(null)});
  dialog.addEventListener('cancel',event=>{event.preventDefault();finish(null)});
  document.body.append(dialog);dialog.showModal();
 });
}
async function move(to:Square){
 if(promotionPending||game.isGameOver())return;
 if(friendRoom&&onlineSide!==game.turn())return;
 if(selected&&targets.includes(to)){const captured=game.get(to),moving=game.get(selected);if(gameMode==='battle'&&captured?.type==='q'&&game.moves({verbose:true}).length>1){const guard=blockGuardedQueenCapture(battleState,captured.color);if(guard.blocked){battleState=guard.state;if(friendRoom)friendRoom.send({type:'hello',fen:game.fen(),pgn:game.pgn(),styleId,mode:gameMode,battle:battleState});selected=null;targets=[];notice='QUEEN GUARD · capture blocked by Battle skill!';effectClass='empowered';render();return}}let promotion:'q'|'r'|'b'|'n'='q';if(moving?.type==='p'&&(to[1]==='8'||to[1]==='1')){promotionPending=true;const choice=await choosePromotion();promotionPending=false;if(!choice)return;promotion=choice}const abilityBefore={w:{...abilities.w},b:{...abilities.b}};const result=game.move({from:selected,to,promotion});if(result&&moving){abilityHistory.push(abilityBefore);if(abilityHistory.length>500)abilityHistory.shift();last={from:selected,to};lastCapture=!!captured||!!result.captured;const battleCharged=gameMode==='battle'&&moving.type==='q'&&battleState.nextQueenCaptureBonus[moving.color];if(gameMode==='battle'){const defender=moving.color==='w'?'b':'w';const queenSquare=game.board().flatMap((rank,r)=>rank.map((piece,c)=>piece?.type==='q'&&piece.color===defender?square(r,c):null)).find(Boolean);const threatened=queenSquare&&game.isAttacked(queenSquare,moving.color)?defender:undefined;battleState=applyQueenPassive(battleState,hero,moving.color,moving.type,result.captured??captured?.type,threatened)}if(lastCapture){const capturedType=result.captured??captured?.type??'p';const consumed=consumeCaptureCharge(abilities[moving.color],moving?.type,moving?.color);abilities[moving.color]=consumed.state;notice=describeCapture({kind:'capture',empowered:consumed.empowered||!!battleCharged,piece:pieceNames[capturedType],style:current().name,detail:current().capture});effectClass=consumed.empowered||battleCharged?`empowered ability-${abilities[moving.color].piece}`:'capture'}else{notice='Move completed.';effectClass=''}selected=null;targets=[];render();if(friendRoom)friendRoom.send({type:'move',fen:game.fen(),pgn:game.pgn(),styleId,from:result.from,to:result.to,capture:!!result.captured,...(result.promotion?{promotion:result.promotion}:{}),mode:gameMode,battle:battleState});else if(botLevel!=='off'&&game.turn()==='b')queueBotMove();
return}}
 const piece=game.get(to);if(piece&&piece.color===game.turn()){selected=to;targets=game.moves({square:to,verbose:true}).map(m=>m.to)}else{selected=null;targets=[]}notice='';effectClass='';lastCapture=false;render();
}
render();
