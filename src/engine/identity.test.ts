import {describe,it,expect} from 'vitest';
import {getPlayerDisplayName,normalizePlayerAlias} from './identity';
describe('local player identity',()=>{
 it('normalizes whitespace and trims aliases',()=>expect(normalizePlayerAlias('  Yaro   Baka  ')).toBe('Yaro Baka'));
 it('removes control characters before display',()=>expect(normalizePlayerAlias('Yaro\n\tChess')).toBe('Yaro Chess'));
 it('limits aliases to twenty-four visible characters',()=>expect(Array.from(normalizePlayerAlias('Y'.repeat(30))).length).toBe(24));
 it('does not split a supplementary Unicode character',()=>expect(normalizePlayerAlias('😀'.repeat(25))).toBe('😀'.repeat(24)));
 it('uses a safe default for empty or non-string values',()=>{
  expect(getPlayerDisplayName('  ')).toBe('YARO PLAYER');
  expect(getPlayerDisplayName(null)).toBe('YARO PLAYER');
 });
});
