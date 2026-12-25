import {describe,it,expect} from 'vitest';
import {styles} from '../styles/catalog';
import {getQueenHero} from './queen-heroes';
describe('queen hero roster',()=>{it('assigns a unique character and named passive/skill to every style',()=>{const roster=styles.map(getQueenHero);expect(new Set(roster.map(x=>x.id)).size).toBe(styles.length);for(const hero of roster){expect(hero.passive).toBeTruthy();expect(hero.skill).toBeTruthy();expect(hero.passiveRule).toBeTruthy();expect(hero.skillRule).toBeTruthy();}})});
