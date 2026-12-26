import {describe,expect,it} from 'vitest';
import {Chess} from 'chess.js';
import {styles,getStyle} from '../styles/catalog';
import {activateStyleAbility,applyCaptureAbilityPair,consumeCaptureCharge,createAbilityState} from './abilities';
describe('style catalogue',()=>{it('ships six original multiverse themes',()=>expect(styles.map(s=>s.id)).toEqual(['demon-slayer','celestial','cyberpunk','abyssal','imperial','verdant']));it('has unique ids',()=>expect(new Set(styles.map(s=>s.id)).size).toBe(styles.length));it('defines individual visual and skill data for all six pieces',()=>{for(const s of styles)for(const code of ['k','q','r','b','n','p'] as const){expect(s.pieces[code].detail.length).toBeGreaterThan(0);expect(s.pieces[code].passive.length).toBeGreaterThan(0);expect(s.pieces[code].active.length).toBeGreaterThan(0)}});it('falls back to first style',()=>expect(getStyle('unknown').id).toBe(styles[0].id))});
describe('ability charge',()=>{it('tracks Black charges independently from White',()=>{const black=activateStyleAbility(styles[0],createAbilityState(),'q','b');expect(black.owner).toBe('b');expect(consumeCaptureCharge(black,'q','w').empowered).toBe(false);expect(consumeCaptureCharge(black,'q','b').empowered).toBe(true)});it('starts empty and consumes exactly once',()=>{const charged=activateStyleAbility(styles[0],createAbilityState(),'n');expect(charged.charged).toBe(true);expect(charged.piece).toBe('n');expect(charged.owner).toBe('w');const wrongSide=consumeCaptureCharge(charged,'n','b');expect(wrongSide.empowered).toBe(false);expect(wrongSide.state.charged).toBe(true);const mismatch=consumeCaptureCharge(charged,'q');expect(mismatch.empowered).toBe(false);expect(mismatch.state.charged).toBe(true);const used=consumeCaptureCharge(mismatch.state,'n','w');expect(used.empowered).toBe(true);expect(consumeCaptureCharge(used.state,'n').empowered).toBe(false)})});
describe('authoritative multiplayer capture abilities',()=>{
 it('consumes only the capturing side charge after a valid capture',()=>{
  const abilities={w:createAbilityState(),b:activateStyleAbility(styles[0],createAbilityState(),'q','b')};
  const next=applyCaptureAbilityPair(abilities,'b','q',true);
  expect(next.b.charged).toBe(false);
  expect(next.b.uses).toBe(1);
  expect(next.w).toEqual(abilities.w);
 });
 it('keeps a charge when the move is not a capture or the piece does not match',()=>{
  const abilities={w:createAbilityState(),b:activateStyleAbility(styles[0],createAbilityState(),'n','b')};
  expect(applyCaptureAbilityPair(abilities,'b','n',false)).toEqual(abilities);
  expect(applyCaptureAbilityPair(abilities,'b','q',true)).toEqual(abilities);
 });
});

describe('chess.js classic rules',()=>{it('accepts e4',()=>{const c=new Chess();c.move({from:'e2',to:'e4'});expect(c.turn()).toBe('b')});it('rejects illegal moves',()=>expect(()=>new Chess().move({from:'e2',to:'e5'})).toThrow());it('detects checkmate',()=>{const c=new Chess();for(const m of ['f3','e5','g4','Qh4#'])c.move(m);expect(c.isCheckmate()).toBe(true)});it('supports castling and moves the rook',()=>{const c=new Chess('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');c.move({from:'e1',to:'g1'});expect(c.get('f1')?.type).toBe('r')});it('supports en passant capture',()=>{const c=new Chess('8/8/8/3pP3/8/8/8/4K2k w - d6 0 1');const move=c.move({from:'e5',to:'d6'});expect(move.isEnPassant()).toBe(true);expect(move.captured).toBe('p')});it('supports pawn promotion',()=>{const c=new Chess('7k/P7/8/8/8/8/8/7K w - - 0 1');const move=c.move({from:'a7',to:'a8',promotion:'q'});expect(move.promotion).toBe('q');expect(c.get('a8')?.type).toBe('q')});it('detects stalemate',()=>{const c=new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');expect(c.isStalemate()).toBe(true)})});
