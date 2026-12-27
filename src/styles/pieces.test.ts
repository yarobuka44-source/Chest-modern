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
  for(const piece of pieces){const variants=['demon-slayer','celestial','cyberpunk','abyssal','imperial','verdant'].map(style=>pieceSvg(piece,style));expect(new Set(variants).size).toBe(6)}
 });
 it('gives every Battle Queen a unique character mark without replacing her chess silhouette',()=>{const heroes=['mahoraga','saitama','motoko','griffith','frieren','nezuko'];const variants=heroes.map(hero=>pieceSvg('q','demon-slayer',hero));expect(new Set(variants).size).toBe(heroes.length);for(const svg of variants){expect(svg).toContain('<path');expect(svg).toContain('viewBox="0 0 100 100"')}expect(pieceSvg('r','demon-slayer','mahoraga')).toBe(pieceSvg('r','demon-slayer','saitama'))});
 it('gives every anime hero a distinct pawn-warrior crest while keeping a pawn silhouette',()=>{const heroes=['mahoraga','saitama','motoko','griffith','frieren','nezuko'];const variants=heroes.map(hero=>pieceSvg('p','demon-slayer',hero));expect(new Set(variants).size).toBe(heroes.length);for(const svg of variants){expect(svg).toContain('viewBox="0 0 100 100"');expect(svg).toContain('M35 22');expect(svg).toContain('var(--accent)')}expect(pieceSvg('p','demon-slayer','mahoraga')).not.toBe(pieceSvg('p','demon-slayer','nezuko'))});
 it('adds a dedicated sculpted detail layer for every chess role',()=>{const artwork=pieces.map(piece=>pieceSvg(piece));expect(new Set(artwork).size).toBe(6);for(const svg of artwork)expect(svg).toContain('piece-role-sculpt')});
 it('falls back to the default engraving for unknown styles',()=>expect(pieceSvg('k','unknown')).toBe(pieceSvg('k','demon-slayer')));
});
