import { describe, it, expect } from 'vitest';
import { Chess } from 'chess.js';
import { applyRemoteMove } from './protocol';

describe('friend room remote move validation', () => {
  it('accepts one legal move from the expected remote side', () => {
    const current = new Chess();
    current.move({ from: 'e2', to: 'e4' });
    const expected = new Chess(current.fen());
    expected.move({ from: 'e7', to: 'e5' });
    const accepted = applyRemoteMove(current.fen(), 'b', {
      from: 'e7', to: 'e5', capture: false, fen: expected.fen(),
    });
    expect(accepted?.fen()).toBe(expected.fen());
  });

  it('rejects a move when it is not the remote side turn', () => {
    const game = new Chess();
    game.move('e4');
    expect(applyRemoteMove(game.fen(), 'w', {
      from: 'e7', to: 'e5', capture: false, fen: new Chess('rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1').fen(),
    })).toBeNull();
  });

  it('rejects illegal moves and forged resulting positions', () => {
    const current = new Chess();
    current.move({ from: 'e2', to: 'e4' });
    const position = current.fen();
    expect(applyRemoteMove(position, 'b', { from: 'e7', to: 'e4', capture: true, fen: position })).toBeNull();
    const legal = new Chess(position);
    legal.move({ from: 'e7', to: 'e5' });
    expect(applyRemoteMove(position, 'b', { from: 'e7', to: 'e5', capture: false, fen: position })).toBeNull();
  });

  it('rejects a forged capture flag even when the move and FEN are legal', () => {
    const current = new Chess();
    current.move({ from: 'e2', to: 'e4' });
    const expected = new Chess(current.fen());
    expected.move({ from: 'd7', to: 'd5' });
    expect(applyRemoteMove(current.fen(), 'b', {
      from: 'd7', to: 'd5', capture: true, fen: expected.fen(),
    })).toBeNull();
  });

  it('requires the capture flag for an actual capture', () => {
    const current = new Chess('4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1');
    const expected = new Chess(current.fen());
    expected.move({ from: 'e4', to: 'd5' });
    expect(applyRemoteMove(current.fen(), 'w', {
      from: 'e4', to: 'd5', capture: false, fen: expected.fen(),
    })).toBeNull();
  });

  it('rejects a move made by the wrong color', () => {
    const start = new Chess().fen();
    expect(applyRemoteMove(start, 'b', { from: 'e2', to: 'e4', capture: false, fen: start })).toBeNull();
  });

  it('replays en passant as a capture with the correct resulting position', () => {
    const current = new Chess('8/8/8/3pP3/8/8/8/4K2k w - d6 0 1');
    const expected = new Chess(current.fen());
    expected.move({ from: 'e5', to: 'd6' });
    const accepted = applyRemoteMove(current.fen(), 'w', {
      from: 'e5', to: 'd6', capture: true, fen: expected.fen(),
    });
    expect(accepted?.fen()).toBe(expected.fen());
    expect(accepted?.get('d5')).toBeUndefined();
  });

  it('replays a valid promotion and rejects a forged promotion choice', () => {
    const current = new Chess('7k/P7/8/8/8/8/8/7K w - - 0 1');
    const expected = new Chess(current.fen());
    expected.move({ from: 'a7', to: 'a8', promotion: 'n' });
    const accepted = applyRemoteMove(current.fen(), 'w', {
      from: 'a7', to: 'a8', promotion: 'n', capture: false, fen: expected.fen(),
    });
    expect(accepted?.get('a8')?.type).toBe('n');
    expect(applyRemoteMove(current.fen(), 'w', {
      from: 'a7', to: 'a8', promotion: 'x', capture: false, fen: expected.fen(),
    })).toBeNull();
  });

  it('rejects malformed current or resulting FEN values', () => {
    expect(applyRemoteMove('not-a-fen', 'w', {
      from: 'e2', to: 'e4', capture: false, fen: 'not-a-fen',
    })).toBeNull();
    const current = new Chess();
    expect(applyRemoteMove(current.fen(), 'w', {
      from: 'e2', to: 'e4', capture: false, fen: 'forged',
    })).toBeNull();
  });

});