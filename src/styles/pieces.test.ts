import {describe,expect,it} from 'vitest';
import {pieceSvg} from './pieces';

describe('original chess silhouettes',()=>{
  it('renders a scalable SVG for all six traditional piece types',()=>{
    for(const piece of ['k','q','r','b','n','p'] as const){
      const svg=pieceSvg(piece);
      expect(svg).toContain('<svg');
      expect(svg).toContain('viewBox="0 0 100 100"');
      expect(svg).toContain('</svg>');
    }
  });
});
