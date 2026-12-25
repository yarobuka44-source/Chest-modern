import {describe,expect,it} from 'vitest';
import {describeCapture} from './effects';

describe('style capture feedback',()=>{
 it('names the visual theme and captured piece',()=>{
  const message=describeCapture({kind:'capture',empowered:false,piece:'Knight',style:'Astral Covenant',detail:'A constellation flash.'});
  expect(message).toContain('Knight');
  expect(message).toContain('A constellation flash.');
 });
 it('identifies an empowered capture and its selected piece signature',()=>{
  const message=describeCapture({kind:'capture',empowered:true,piece:'Rook',style:'Neon Circuit',detail:'A scanline burst.'});
  expect(message).toContain('Neon Circuit');
  expect(message).toContain('Rook');
  expect(message).toContain('scanline burst');
 });
});
