import { describe, expect, it } from 'vitest';
import { createProfileBackup, parseProfileBackup } from './profile-backup';
import { emptyStats, recordMatch, type MatchRecord } from './stats';

const record: MatchRecord = {
  id: 'match-1', date: '2026-12-27T00:00:00.000Z', mode: 'classic',
  opponent: 'bot', outcome: 'win', userSide: 'w', plies: 18, pgn: '1. e4 e5'
};

describe('profile backup', () => {
  it('round-trips a local profile', () => {
    const stats = recordMatch(emptyStats(), record);
    const backup = createProfileBackup(stats, '2026-12-27T00:00:00.000Z');
    expect(parseProfileBackup(JSON.stringify(backup))).toEqual(stats);
  });

  it('rejects a file from another app or unsupported version', () => {
    expect(() => parseProfileBackup(JSON.stringify({ app: 'OTHER', version: 1 }))).toThrow();
    expect(() => parseProfileBackup(JSON.stringify({ app: 'YARO_CHESS_PROFILE', version: 9 }))).toThrow();
  });

  it('rejects invalid records instead of silently restoring a partial profile', () => {
    const backup = createProfileBackup({ version: 1, history: [{ ...record, date: 'invalid' }] as MatchRecord[] });
    expect(() => parseProfileBackup(JSON.stringify(backup))).toThrow();
  });

  it('rejects duplicate match IDs', () => {
    const duplicate = createProfileBackup({ version: 1, history: [record, record] });
    expect(() => parseProfileBackup(JSON.stringify(duplicate))).toThrow(/duplicate/i);
  });

  it('rejects oversized backup text', () => {
    expect(() => parseProfileBackup(' '.repeat(4_000_001))).toThrow(/too large/i);
  });

  it('measures the actual UTF-8 byte size of multibyte backup text', () => {
    expect(() => parseProfileBackup('😀'.repeat(1_000_001))).toThrow(/too large/i);
  });
});
