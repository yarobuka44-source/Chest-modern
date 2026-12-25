import { describe,expect,it } from 'vitest';
import { Chess } from 'chess.js';
import { styles,getStyle } from '../styles/catalog';
import { activateStyleAbility,consumeCaptureCharge,createAbilityState } from './abilities';

describe('YARO CHESS style catalogue',()=>{
 it('contains unique style identifiers',()=>{expect(new Set(styles.map(s=>s.id)).size).toBe(styles.length)});
 it('defines all six chess-piece treatments for every style',()=>{for(const style of styles){for(const code of ['k','q','r','b','n','p'])expect(style.pieces[code as keyof typeof style.pieces]).toBeTruthy()}});
 it('falls back to the first style for an unknown id',()=>{expect(getStyle('missing').id).toBe(styles[0].id)});
});
describe('style ability charge',()=>{
 it('starts uncharged',()=>{expect(createAbilityState().charged).toBe(false)});
 it('charges and is consumed by one capture only',()=>{const charged=activateStyleAbility(styles[0],createAbilityState());expect(charged.charged).toBe(true);const consumed=consumeCaptureCharge(charged);expect(consumed.empowered).toBe(true);expect(consumed.state.charged).toBe(false);expect(consumeCaptureCharge(consumed.state).empowered).toBe(false)});
});
describe('classic chess rules',()=>{
 it('accepts a legal opening move',()=>{const chess=new Chess();expect(chess.move({from:'e2',to:'e4'})).toBeTruthy();expect(chess.turn()).toBe('b')});
 it('rejects an illegal move',()=>{const chess=new Chess();expect(()=>chess.move({from:'e2',to:'e5'})).toThrow()});
 it('recognizes checkmate',()=>{const chess=new Chess();for(const move of ['f3','e5','g4','Qh4#'])chess.move(move);expect(chess.isCheckmate()).toBe(true)});
});
