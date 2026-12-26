import { Chess, type Square } from 'chess.js';

export type RemoteMove = {
  from: string;
  to: string;
  promotion?: string;
  capture: boolean;
  fen: string;
};

/**
 * Replays exactly one peer move against the current local position.
 * A peer-provided PGN/FEN is never accepted as the source of truth for a move.
 */
export function applyRemoteMove(
  currentFen: string,
  remoteSide: 'w' | 'b',
  message: RemoteMove,
): Chess | null {
  try {
    const game = new Chess(currentFen);
    if (game.turn() !== remoteSide) return null;
    const from = message.from as Square;
    const to = message.to as Square;
    const piece = game.get(from);
    if (!piece || piece.color !== remoteSide) return null;
    if (message.promotion && !['q', 'r', 'b', 'n'].includes(message.promotion)) return null;
    const result = game.move({
      from,
      to,
      ...(message.promotion ? { promotion: message.promotion } : {}),
    });
    if (!result || !!result.captured !== message.capture || game.fen() !== message.fen) return null;
    return game;
  } catch {
    return null;
  }
}
