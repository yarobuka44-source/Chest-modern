import type { PieceCode } from './types';

const base = '<path d="M24 86h52l-4 7H28z" /><path d="M20 94h60v3H20z" opacity=".65"/>';
const forms:Record<PieceCode,string>={
  p:'<circle cx="50" cy="22" r="10"/><path d="M42 35c-1 7-5 12-10 18l-5 28h46l-5-28c-5-6-9-11-10-18z"/><path d="M40 47h20M36 69h28" fill="none" stroke="var(--accent)" stroke-width="2.5"/>',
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
export function pieceSvg(piece:PieceCode,styleId='demon-slayer',heroId?:string):string {
  return '<svg class="piece-svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">'+forms[piece]+'<g class="piece-engraving">'+(engravings[styleId]??engravings['demon-slayer'])+'</g>'+(piece==='q'?(queenEmblems[styleId]??queenEmblems['demon-slayer'])+(heroId?queenHeroMarks[heroId]??'':''):'')+base+'</svg>';
}
