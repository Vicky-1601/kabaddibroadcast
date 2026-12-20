export const FREE_AGENT = { id: 0, name: 'Free Agent', color: '#64748b', city: 'N/A' };

export const initials = (name = '') =>
  name.split(' ').filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase() || 'KP';

export const totalPts = (p) => p.raidPts + p.tacklePts;

export function computeStandings(teams, matches, teamIdsFilter = null) {
  const pool = teamIdsFilter ? teams.filter((t) => teamIdsFilter.includes(t.id)) : teams;
  const table = pool.map((t) => ({ ...t, played: 0, wins: 0, losses: 0, draws: 0, points: 0, scoreDiff: 0 }));
  const map = new Map(table.map((row) => [row.id, row]));

  matches.forEach((m) => {
    if (m.status !== 'Completed') return;
    const a = map.get(m.teamAId);
    const b = map.get(m.teamBId);
    if (!a || !b) return;
    a.played++; b.played++;
    a.scoreDiff += m.scoreA - m.scoreB;
    b.scoreDiff += m.scoreB - m.scoreA;
    if (m.scoreA > m.scoreB) {
      a.wins++; a.points += 5;
      b.losses++; if (m.scoreA - m.scoreB <= 7) b.points += 1;
    } else if (m.scoreB > m.scoreA) {
      b.wins++; b.points += 5;
      a.losses++; if (m.scoreB - m.scoreA <= 7) a.points += 1;
    } else {
      a.draws++; b.draws++;
      a.points += 3; b.points += 3;
    }
  });

  return table.sort((x, y) => y.points - x.points || y.wins - x.wins || y.scoreDiff - x.scoreDiff);
}
