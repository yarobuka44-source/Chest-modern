import type { PieceCode } from './types';

const base = '<path d="M24 86h52l-4 7H28z" /><path d="M20 94h60v3H20z" opacity=".65"/>';
const forms:Record<PieceCode,string>={
  p:'<path d="M29 43Q18 58 23 81l9 8h36l9-8Q82 58 71 43l-9-8H38z" opacity=".72"/><path d="M35 22Q36 7 50 8q16 0 16 16l-3 18H37z"/><path d="M36 22q-8 8-5 19l9-5 5-12M64 19q10 7 7 20l-9-4-5-13" fill="var(--accent)" opacity=".9"/><path d="M39 25q11-7 22 0l-2 13q-9 8-18 0z" fill="#e9c6a4" stroke="var(--accent)" stroke-width="1.2"/><path d="M42 31l5 1M53 32l5-1" stroke="#342b2a" stroke-width="2.4" stroke-linecap="round"/><path d="M47 39q3 2 6 0" fill="none" stroke="#8d5148" stroke-width="1.4" stroke-linecap="round"/><path d="M37 23q4-13 15-11 8 0 12 9l-8-3-6 5-6-4z" fill="var(--accent)"/><path d="M34 45l-9 10 8 5 8-8M66 45l9 10-8 5-8-8" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/><path d="M40 45l-5 25 15 10 15-10-5-25-10 6z"/><path d="M40 48l10 6 10-6M50 54v21M37 68h26" fill="none" stroke="var(--accent)" stroke-width="2.2"/><path d="M43 82l-4 8h22l-4-8" /><path d="M35 58l-5 9M65 58l5 9" stroke="var(--accent)" stroke-width="2" stroke-linecap="round"/>',
  r:'<path d="M32 22h10v9h8v-9h8v9h8v-9h10v21h-6v39H38V43h-6z"/><path d="M40 50h20M40 59h20M40 68h20" fill="none" stroke="var(--accent)" stroke-width="2.5"/>',
  n:'<path d="M31 81l5-21c-5-8-5-19 1-27l14-14 3 13c13 4 20 14 17 27l-5 22z"/><path d="M48 35l-8 12 14-3M58 49l-2 2" fill="none" stroke="var(--accent)" stroke-width="2.8" stroke-linecap="round"/><circle cx="58" cy="39" r="2.5" fill="var(--accent)"/>',
  b:'<path d="M50 13c-8 9-14 17-14 27 0 6 4 11 9 14l-9 27h28l-9-27c5-3 9-8 9-14 0-10-6-18-14-27z"/><path d="M50 19l-5 18 5 8 5-8zM39 62h22" fill="none" stroke="var(--accent)" stroke-width="2.5"/>',
  q:'<path d="M30 29l8 13 12-21 12 21 8-13-3 31H33z"/><circle cx="30" cy="25" r="4"/><circle cx="50" cy="18" r="4"/><circle cx="70" cy="25" r="4"/><path d="M36 64h28l5 16H31z"/><path d="M38 70h24" fill="none" stroke="var(--accent)" stroke-width="2.5"/>',
  k:'<path d="M46 9h8v12h11v8H54v10h-8V29H35v-8h11z"/><path d="M50 40c-12 0-18 8-18 17 0 5 3 9 8 12l-7 11h34l-7-11c5-3 8-7 8-12 0-9-6-17-18-17z"/><path d="M42 59h16M50 49v20" fill="none" stroke="var(--accent)" stroke-width="2.5"/>'
};
const engravings:Record<string,string>={
 'demon-slayer':'<path d="M50 48c-7-7-15-4-15 3 0 8 15 15 15 15s15-7 15-15c0-7-8-10-15-3z" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".8"/>',
 celestial:'<path d="M50 47l2.5 7.5L60 57l-7.5 2.5L50 67l-2.5-7.5L40 57l7.5-2.5z" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".9"/>',
 cyberpunk:'<path d="M39 52h9v8h13M61 60v8M39 68h8" fill="none" stroke="var(--accent)" stroke-width="2" opacity=".9"/>',
 abyssal:'<path d="M50 45c-8 0-14 6-14 13 0 8 7 13 14 13s14-5 14-13c0-7-6-13-14-13z" fill="none" stroke="var(--accent)" stroke-width="1.8"/><path d="M50 49v18M42 58h16M44 52l12 12M56 52L44 64" stroke="var(--accent)" stroke-width="1.3" opacity=".8"/>',
 imperial:'<path d="M50 45c-5 7-12 9-12 16 0 6 5 9 12 9s12-3 12-9c0-7-7-9-12-16z" fill="none" stroke="var(--accent)" stroke-width="1.8"/><path d="M42 62h16M46 56h8" stroke="var(--accent)" stroke-width="1.4"/>',
 verdant:'<path d="M50 70c-18-10-17-27 0-29 17 2 18 19 0 29z" fill="none" stroke="var(--accent)" stroke-width="1.8"/><path d="M50 68V46M50 57l-7-6M50 61l7-7" fill="none" stroke="var(--accent)" stroke-width="1.4"/>'

};

const pawnHeroDetails:Record<string,string>={
 mahoraga:'<g fill="none" stroke="var(--accent)" stroke-width="2"><circle cx="50" cy="7" r="6"/><circle cx="50" cy="7" r="2"/><path d="M50 0v2M43 7h-3M57 7h3"/></g>',
 saitama:'<path d="M50 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="var(--accent)"/>',
 motoko:'<path d="M30 18h13v4h14v-4h13" fill="none" stroke="var(--accent)" stroke-width="2.5"/><path d="M38 28h24" stroke="var(--accent)" stroke-width="1.5"/>',
 griffith:'<path d="M50 2q-8 7 0 14 8-7 0-14z" fill="var(--accent)"/><path d="M40 17q10-8 20 0" fill="none" stroke="var(--accent)" stroke-width="1.5"/>',
 frieren:'<path d="M50 2l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="none" stroke="var(--accent)" stroke-width="1.8"/><circle cx="50" cy="9" r="9" fill="none" stroke="var(--accent)" opacity=".55"/>',
 nezuko:'<path d="M39 17q-8-12 0-15 8 8 3 17M61 17q8-12 0-15-8 8-3 17" fill="var(--accent)" opacity=".9"/><path d="M42 18h16" stroke="var(--accent)" stroke-width="2"/>'
};
const queenEmblems:Record<string,string>={
 'demon-slayer':'<g fill="none" stroke="var(--accent)" stroke-width="2"><circle cx="50" cy="47" r="18"/><circle cx="50" cy="47" r="13"/><path d="M50 25v7M50 62v7M28 47h7M65 47h7M35 32l5 5M60 57l5 5M65 32l-5 5M40 57l-5 5"/></g>',
 celestial:'<g fill="none" stroke="var(--accent)" stroke-width="2"><path d="M50 24l5 13 13 5-13 5-5 13-5-13-13-5 13-5z"/><circle cx="50" cy="43" r="21" opacity=".5"/></g>',
 cyberpunk:'<g fill="none" stroke="var(--accent)" stroke-width="2"><path d="M31 35h12v8h14v-8h12M31 35v24h10v9M69 35v24H57v9M41 51h18M50 43v24"/><circle cx="50" cy="51" r="5"/></g>',
 abyssal:'<g fill="none" stroke="var(--accent)" stroke-width="2"><circle cx="50" cy="46" r="19"/><path d="M50 24a22 22 0 0 1 0 44 16 16 0 0 0 0-44z" fill="var(--accent)" opacity=".28"/><path d="M50 34v25M38 46h24"/></g>',
 imperial:'<g fill="none" stroke="var(--accent)" stroke-width="2"><path d="M50 25l4 12 12 4-12 4-4 12-4-12-12-4 12-4z"/><path d="M34 60q16 12 32 0M39 65q11 8 22 0"/></g>',
 verdant:'<g fill="none" stroke="var(--accent)" stroke-width="2"><path d="M50 67c-21-12-17-34 0-37 17 3 21 25 0 37z"/><path d="M50 64V35M50 50l-10-9M50 56l10-11"/><circle cx="50" cy="44" r="20" opacity=".4"/></g>'
};
const queenHeroMarks:Record<string,string>={
 mahoraga:'<g fill="none" stroke="var(--accent)" stroke-width="1.8" opacity=".9"><circle cx="50" cy="11" r="8"/><circle cx="50" cy="11" r="3"/><path d="M50 0v5M50 17v5M39 11h5M56 11h5M42 3l4 4M54 15l4 4M58 3l-4 4M46 15l-4 4"/></g>',
 saitama:'<path d="M50 2l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="none" stroke="var(--accent)" stroke-width="2"/><path d="M35 25q15-9 30 0" fill="none" stroke="var(--accent)" stroke-width="1.5"/>',
 motoko:'<g fill="none" stroke="var(--accent)" stroke-width="2"><path d="M32 17h36l-5 8H37zM36 28h-7v6h7M64 28h7v6h-7M42 21v3M58 21v3"/></g>',
 griffith:'<g fill="none" stroke="var(--accent)" stroke-width="2"><path d="M50 1a12 12 0 1 0 12 12A10 10 0 0 1 50 1z"/><path d="M36 15q14-10 28 0" opacity=".7"/></g>',
 frieren:'<g fill="none" stroke="var(--accent)" stroke-width="1.6"><circle cx="50" cy="12" r="10"/><circle cx="50" cy="12" r="4"/><path d="M50 0v4M50 20v4M38 12h4M58 12h4M42 4l3 3M55 17l3 3M58 4l-3 3M45 17l-3 3"/></g>',
 nezuko:'<g fill="none" stroke="var(--accent)" stroke-width="2"><path d="M50 24q-12-13 0-22 12 9 0 22zM39 22q-11-7-9-17 12 1 15 13M61 22q11-7 9-17-12 1-15 13" /><path d="M50 5v17"/></g>'
};
const pieceDetails:Record<PieceCode,string>={
  p:'<path d="M40 50l10 7 10-7M38 62l12 5 12-5M42 77l8 4 8-4" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".8"/><path d="M43 47l-3 7 10 5 10-5-3-7" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="1.4"/>',
  r:'<path d="M34 34h32M38 43h24M38 78h24" fill="none" stroke="var(--accent)" stroke-width="1.8"/><path d="M38 32v-7m12 7v-7m12 7v-7" stroke="#fff" stroke-opacity=".6" stroke-width="2"/><path d="M43 51v24m14-24v24" stroke="#fff" stroke-opacity=".22" stroke-width="1.5"/>',
  n:'<path d="M38 53q7-9 15-8 10 1 16 11M39 59q10-5 19-2M40 67q9 3 18 0" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round"/><path d="M43 28q5-8 12-9M48 32l8-9M53 35l8-7" fill="none" stroke="#fff" stroke-opacity=".42" stroke-width="1.6"/><path d="M63 43l5 4" stroke="#fff" stroke-width="1.4" stroke-opacity=".55"/>',
  b:'<path d="M50 17v25M43 27h14M40 57h20M42 64h16" fill="none" stroke="var(--accent)" stroke-width="1.8"/><path d="M50 15l-3 8 3 5 3-5z" fill="#fff" fill-opacity=".35"/><path d="M40 77h20" stroke="#fff" stroke-opacity=".28" stroke-width="2"/>',
  q:'<path d="M36 35l14 8 14-8M36 60h28M40 67h20" fill="none" stroke="var(--accent)" stroke-width="1.7"/><path d="M50 43l-4 9 4 5 4-5z" fill="#fff" fill-opacity=".45"/><circle cx="50" cy="57" r="2.4" fill="#fff" fill-opacity=".7"/>',
  k:'<path d="M50 39v37M39 55h22M39 69h22" fill="none" stroke="var(--accent)" stroke-width="1.8"/><path d="M42 44l8 6 8-6M42 78l8 5 8-5" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="1.6"/><circle cx="50" cy="53" r="3" fill="#fff" fill-opacity=".48"/>'
};
const roleSculpt:Record<PieceCode,string>={
 p:'<g fill="none" stroke="var(--accent)" stroke-width="1.7" stroke-linecap="round"><path d="M36 52l-5 7 8 3M64 52l5 7-8 3M43 73l7 4 7-4"/><path d="M44 46l6 4 6-4" stroke="#fff" stroke-opacity=".55"/></g>',
 r:'<g fill="none" stroke="var(--accent)" stroke-width="2"><path d="M34 28h32M36 39h28M36 74h28"/><path d="M44 45v29M56 45v29" stroke="#fff" stroke-opacity=".34"/><path d="M32 31l4 4m28-4-4 4" stroke="#fff" stroke-opacity=".55"/></g>',
 n:'<g fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M37 55q7-12 17-12 10 0 15 9l-5 4M39 62q10-5 20-2M43 25l8-9 2 13 10 5"/><path d="M42 48l-5 7 8 2M61 38l8 6" stroke="#fff" stroke-opacity=".5"/></g>',
 b:'<g fill="none" stroke="var(--accent)" stroke-width="1.8"><path d="M40 52q10 7 20 0M38 72q12 7 24 0M44 31l6 8 6-8"/><path d="M50 45v30" stroke="#fff" stroke-opacity=".38"/><circle cx="50" cy="17" r="2.5" fill="#fff" fill-opacity=".6" stroke="none"/></g>',
 q:'<g fill="none" stroke="var(--accent)" stroke-width="1.9" stroke-linejoin="round"><path d="M34 32l7 8 9-15 9 15 7-8M36 62q14 9 28 0M40 68q10 6 20 0"/><path d="M50 28v12" stroke="#fff" stroke-opacity=".65"/><circle cx="50" cy="49" r="3.2" fill="#fff" fill-opacity=".6" stroke="none"/></g>',
 k:'<g fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round"><path d="M39 44l-8 8 8 8M61 44l8 8-8 8M40 73l10 7 10-7"/><path d="M50 10v25M38 22h24" stroke="#fff" stroke-opacity=".55"/><circle cx="50" cy="53" r="4" fill="#fff" fill-opacity=".42" stroke="none"/></g>'
};
export function pieceSvg(piece:PieceCode,styleId='demon-slayer',heroId?:string):string {
  const finish='<defs><linearGradient id="piece-metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".88"/><stop offset=".2" stop-color="currentColor" stop-opacity=".96"/><stop offset=".52" stop-color="currentColor"/><stop offset=".78" stop-color="#111" stop-opacity=".24"/><stop offset="1" stop-color="currentColor"/></linearGradient><linearGradient id="piece-edge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset=".48" stop-color="currentColor" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient></defs>';
  const ornaments=(piece==='q'?(queenEmblems[styleId]??queenEmblems['demon-slayer'])+(heroId?queenHeroMarks[heroId]??'':''):piece==='p'&&heroId?(pawnHeroDetails[heroId]??''):'');
  return '<svg class="piece-svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">'+finish+'<g fill="url(#piece-metal)">'+forms[piece]+base+'</g><g class="piece-engraving">'+(engravings[styleId]??engravings['demon-slayer'])+'</g><g class="piece-detail">'+pieceDetails[piece]+'</g><g class="piece-role-sculpt">'+roleSculpt[piece]+'</g>'+ornaments+'<path d="M28 91h44" fill="none" stroke="url(#piece-edge)" stroke-width="2" opacity=".8"/></svg>';
}
