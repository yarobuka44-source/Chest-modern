import {describe,expect,it} from 'vitest';
import {describeCapture} from './effects';

describe('theme capture feedback',()=>{
  it('uses the theme-authored capture description',()=>{
    expect(describeCapture({kind:'capture',empowered:false,piece:'Rook',style:'Astral Covenant',detail:'A star trace fades.'})).toContain('A star trace fades.');
  });
  it('keeps empowered feedback distinct',()=>{
    expect(describeCapture({kind:'capture',empowered:true,piece:'Knight',style:'Neon Circuit',detail:'A scanline ripple.'})).toContain('ability amplified');
  });
});
