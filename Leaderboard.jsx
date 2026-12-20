import { useApp } from '../context/AppContext.jsx';
import Shield from '../components/Shield.jsx';
import RankMedal from '../components/RankMedal.jsx';
import { computeStandings } from '../lib/utils.js';

function TopList({ title, icon, tone, rows, field }) {
  const { getTeamName } = useApp();
  return (
    <div className="pro-card overflow-hidden">
      <div className={`p-4 border-b border-white/10 font-display font-bold text-xl uppercase ${tone}`}>{icon}{title}</div>
      <table className="w-full text-sm">
        <tbody className="divide-y divide-white/5">
          {rows.length ? rows.map((p, i) => (
            <tr key={p.id} className="hover:bg-white/5">
              <td className="p-3.5 w-10 text-center"><RankMedal index={i} /></td>
              <td className="p-3.5"><div className="font-semibold">{p.name}</div><div className="text-xs text-slate-400">{getTeamName(p.teamId)}</div></td>
              <td className={`p-3.5 text-right font-display font-black text-xl ${tone}`}>{p[field]} <span className="text-xs font-sans font-semibold text-slate-400">pts</span></td>
            </tr>
          )) : <tr><td className="p-6 text-center text-slate-400">No players yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

export default function Leaderboard() {
  const { teams, players, matches } = useApp();
  const standings = computeStandings(teams, matches);
  const topRaiders = [...players].sort((a, b) => b.raidPts - a.raidPts).slice(0, 5);
  const topDefenders = [...players].sort((a, b) => b.tacklePts - a.tacklePts).slice(0, 5);

  return (
    <>
      <div className="mb-6">
        <h2 className="font-display font-black text-3xl uppercase flex items-center gap-2"><i className="fa-solid fa-ranking-star text-gold"></i>Official Leaderboard</h2>
        <p className="text-xs text-slate-400 mt-1">Top 4 teams marked <span className="text-emerald-400 font-bold">Q</span> qualify for the Playoffs.</p>
      </div>
      <div className="pro-card overflow-hidden mb-6">
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <span className="font-display font-bold text-xl uppercase text-electric">Team Standings</span>
          <span className="text-[11px] text-slate-400 uppercase tracking-wider">Auto-calculated from Completed Matches</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-obsidian/80 text-electric text-[11px] uppercase tracking-wider">
              <tr><th className="p-3">#</th><th className="text-left p-3">Team</th><th className="p-3">P</th><th className="p-3">W</th><th className="p-3">L</th><th className="p-3">D</th><th className="p-3">SD</th><th className="p-3">Pts</th></tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {standings.length ? standings.map((t, idx) => (
                <tr key={t.id} className={`hover:bg-white/5 transition ${idx < 4 ? 'bg-emerald-500/[0.03]' : ''}`}>
                  <td className="p-3 text-center"><RankMedal index={idx} /></td>
                  <td className="p-3 font-semibold">
                    <div className="flex items-center gap-2.5">
                      <Shield team={t} size="w-7 h-7 text-[10px]" />
                      <span>{t.name}</span>
                      {idx < 4 && <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-400/30" title="Playoff Qualification Zone">Q</span>}
                    </div>
                  </td>
                  <td className="p-3 text-center">{t.played}</td>
                  <td className="p-3 text-center text-emerald-400 font-semibold">{t.wins}</td>
                  <td className="p-3 text-center text-red-400 font-semibold">{t.losses}</td>
                  <td className="p-3 text-center">{t.draws}</td>
                  <td className={`p-3 text-center font-semibold ${t.scoreDiff >= 0 ? 'text-emerald-300' : 'text-red-300'}`}>{t.scoreDiff >= 0 ? `+${t.scoreDiff}` : t.scoreDiff}</td>
                  <td className="p-3 text-center font-display font-black text-xl text-electric">{t.points}</td>
                </tr>
              )) : <tr><td colSpan="8" className="p-8 text-center text-slate-400">No teams registered yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <TopList title="Top Raiders" tone="text-electric" icon={<i className="fa-solid fa-fire mr-2 text-gold"></i>} rows={topRaiders} field="raidPts" />
        <TopList title="Top Defenders" tone="text-royal" icon={<i className="fa-solid fa-shield-halved mr-2"></i>} rows={topDefenders} field="tacklePts" />
      </div>
    </>
  );
}
