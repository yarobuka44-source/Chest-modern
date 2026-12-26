import { describe,expect,it } from 'vitest';
import { escapeHtml } from './escape-html';

describe('escapeHtml',()=>{
 it('escapes HTML text and attribute metacharacters',()=>{
  expect(escapeHtml(`<img src=x onerror="alert('x')"> &`)).toBe('&lt;img src=x onerror=&quot;alert(&#39;x&#39;)&quot;&gt; &amp;');
 });
 it('leaves ordinary room codes unchanged',()=>{
  expect(escapeHtml('room-123_ABC')).toBe('room-123_ABC');
 });
});
