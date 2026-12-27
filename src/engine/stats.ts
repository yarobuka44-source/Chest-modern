export type MatchOpponent = 'bot' | 'friend' | 'local';
export type MatchOutcome = 'win' | 'loss' | 'draw' | 'white-win' | 'black-win';
export type MatchRecord = {
  id: string;
  date: string;
  mode: 'classic' | 'battle';
  opponent: MatchOpponent;
  outcome: MatchOutcome;
  userSide: 'w' | 'b' | null;
  plies: number;
  pgn: string;
  styleId?: string;
};
export type ChessStats = { version: 1; history: MatchRecord[] };
export type StatsSummary = {
  games: number; wins: number; losses: number; draws: number;
  winRate: number; currentStreak: number; bestStreak: number;
  botGames: number; friendGames: number; localGames: number;
};
export const emptyStats = (): ChessStats => ({ version: 1, history: [] });
const MAX_STATS_BYTES = 4_000_000;
const validRecord = (value: unknown): value is MatchRecord => {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<MatchRecord>;
  return typeof item.id === 'string' && item.id.length >= 1 && item.id.length <= 128 &&
    typeof item.date === 'string' && item.date.length <= 40 && Number.isFinite(Date.parse(item.date)) &&
    (item.mode === 'classic' || item.mode === 'battle') &&
    (item.opponent === 'bot' || item.opponent === 'friend' || item.opponent === 'local') &&
    ['win','loss','draw','white-win','black-win'].includes(String(item.outcome)) &&
    (item.userSide === 'w' || item.userSide === 'b' || item.userSide === null) &&
    Number.isInteger(item.plies) && Number(item.plies) >= 0 &&
    typeof item.pgn === 'string' && item.pgn.length <= 20000 && (item.styleId === undefined || typeof item.styleId === 'string' && /^[a-z0-9-]{1,48}$/.test(item.styleId));
};
export function loadStats(raw: string | null): ChessStats {
  if (!raw || new TextEncoder().encode(raw).byteLength > MAX_STATS_BYTES) return emptyStats();
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || (parsed as {version?:unknown}).version !== 1 || !Array.isArray((parsed as {history?:unknown}).history)) return emptyStats();
    const seen = new Set<string>();
    const history = (parsed as {history:unknown[]}).history.filter((item): item is MatchRecord => {
      if (!validRecord(item) || seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    }).slice(0,100);
    return { version: 1, history };
  } catch { return emptyStats(); }
}
export function recordMatch(stats: ChessStats, match: MatchRecord): ChessStats {
  if (!validRecord(match) || stats.history.some(item => item.id === match.id)) return stats;
  return { version: 1, history: [match, ...stats.history].slice(0,100) };
}
export function summarizeStats(stats: ChessStats): StatsSummary {
  const personal = stats.history.filter(item => item.outcome === 'win' || item.outcome === 'loss' || item.outcome === 'draw' && item.opponent !== 'local');
  const wins = personal.filter(item => item.outcome === 'win').length;
  const losses = personal.filter(item => item.outcome === 'loss').length;
  const draws = stats.history.filter(item => item.outcome === 'draw').length;
  let currentStreak = 0;
  for (const item of personal) { if (item.outcome !== 'win') break; currentStreak++; }
  let bestStreak = 0, streak = 0;
  for (const item of [...personal].reverse()) { streak = item.outcome === 'win' ? streak + 1 : 0; bestStreak = Math.max(bestStreak, streak); }
  return {
    games: stats.history.length, wins, losses, draws,
    winRate: personal.length ? Math.round(wins / personal.length * 100) : 0,
    currentStreak, bestStreak,
    botGames: stats.history.filter(item => item.opponent === 'bot').length,
    friendGames: stats.history.filter(item => item.opponent === 'friend').length,
    localGames: stats.history.filter(item => item.opponent === 'local').length
  };
}
