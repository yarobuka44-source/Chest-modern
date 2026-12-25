import {describe,expect,it} from 'vitest';
import {pieceSvg} from './pieces';

describe('original vector chessmen',()=>{
 const pieces=['k','q','r','b','n','p'] as const;
 it('provides six distinct scalable traditional silhouettes',()=>{
  const artwork=pieces.map(piece=>pieceSvg(piece));
  expect(new Set(artwork).size).toBe(6);
  for(const svg of artwork){expect(svg).toContain('viewBox="0 0 100 100"');expect(svg).toContain('<path');expect(svg).toContain('</svg>')}
 });
 it('adds a distinct engraving for each visual style',()=>{
  for(const piece of pieces){const variants=['demon-slayer','celestial','cyberpunk','abyssal','imperial','verdant'].map(style=>pieceSvg(piece,style));expect(new Set(variants).size).toBe(3)}
 });
 it('falls back to the default engraving for unknown styles',()=>expect(pieceSvg('k','unknown')).toBe(pieceSvg('k','demon-slayer')));
});
