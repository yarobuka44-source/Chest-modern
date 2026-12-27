import { loadStats, type ChessStats } from './stats';

export type ProfileBackup = {
  app: 'YARO_CHESS_PROFILE';
  version: 1;
  exportedAt: string;
  stats: ChessStats;
};

const MAX_BACKUP_BYTES = 4_000_000;

export function createProfileBackup(stats: ChessStats, exportedAt = new Date().toISOString()): ProfileBackup {
  return { app: 'YARO_CHESS_PROFILE', version: 1, exportedAt, stats };
}

export function parseProfileBackup(raw: string): ChessStats {
  if (new TextEncoder().encode(raw).byteLength > MAX_BACKUP_BYTES) throw new Error('Backup file is too large.');
  const parsed: unknown = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object') throw new Error('Invalid backup.');
  const value = parsed as Partial<ProfileBackup>;
  if (value.app !== 'YARO_CHESS_PROFILE' || value.version !== 1 ||
      typeof value.exportedAt !== 'string' || !Number.isFinite(Date.parse(value.exportedAt)) ||
      !value.stats || typeof value.stats !== 'object' || value.stats.version !== 1 ||
      !Array.isArray(value.stats.history) || value.stats.history.length > 100) {
    throw new Error('Unsupported or invalid YARO CHESS backup.');
  }
  const restored = loadStats(JSON.stringify(value.stats));
  const ids = new Set<string>();
  const hasDuplicateIds = restored.history.some(record => {
    if (ids.has(record.id)) return true;
    ids.add(record.id);
    return false;
  });
  if (restored.history.length !== value.stats.history.length || hasDuplicateIds) {
    throw new Error('Backup contains invalid or duplicate match records.');
  }
  return restored;
}
