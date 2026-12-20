import { useApp } from '../context/AppContext.jsx';
import Shield from '../components/Shield.jsx';
import Empty from '../components/Empty.jsx';
import { computeStandings } from '../lib/utils.js';

export default function Teams() {
  const { teams, players, matches } = useApp();
  const standingsMap = new Map(computeStandings(teams, matches).map((s) => [s.id, s]));

  return (
    <>
      <div className="mb-6">
        <h2 className="font-display font-black text-3xl uppercase flex items-center gap-2"><i className="fa-solid fa-users text-electric"></i>Registered Franchises</h2>
        <p className="text-xs text-slate-400 mt-1">Official team rosters, leadership, and win-rate progress bars.</p>
      </div>
      {!teams.length ? <Empty>No teams registered yet.</Empty> : (
        <div className="grid md:grid-cols-2 gap-5">
          {teams.map((t) => {
            const st = standingsMap.get(t.id) || { played: 0, wins: 0, losses: 0, draws: 0, points: 0 };
            const squad = players.filter((p) => p.teamId === t.id);
            const winPct = st.played > 0 ? Math.round((st.wins / st.played) * 100) : 0;
            return (
              <div key={t.id} className="pro-card pro-card-lift p-5 flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <Shield team={t} size="w-12 h-12 text-lg" />
                    <div>
                      <h3 className="font-display font-black text-2xl uppercase leading-none">{t.name}</h3>
                      <p className="text-xs text-slate-400 mt-1"><i className="fa-solid fa-location-dot text-electric mr-1"></i>{t.city} • Est. {t.year}</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-electric/15 text-electric border border-electric/30 font-display font-black text-lg">{st.points} PTS</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs bg-obsidian/60 rounded-xl p-3 border border-white/5">
                  <div><span className="text-slate-400">Head Coach:</span> <span className="text-white font-semibold block">{t.coach}</span></div>
                  <div><span className="text-slate-400">Captain:</span> <span className="text-white font-semibold block">{t.captain}</span></div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-400">P: <b className="text-white">{st.played}</b> • W: <b className="text-emerald-400">{st.wins}</b> • L: <b className="text-red-400">{st.losses}</b> • D: <b className="text-slate-200">{st.draws}</b></span>
                    <span className="font-bold text-electric">{winPct}% Win Rate</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${winPct}%`, background: `linear-gradient(90deg, ${t.color}, #00d2ff)` }}></div>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/10">
                  <div className="text-[11px] text-electric uppercase tracking-wider font-bold mb-2">Active Squad ({squad.length})</div>
                  <div className="flex flex-wrap gap-1.5">
                    {squad.length ? squad.map((p) => (
                      <span key={p.id} className="text-xs bg-obsidian/80 border border-white/10 px-2.5 py-1 rounded-lg">
                        <span className="text-electric font-bold">#{p.jersey}</span> {p.name} <span className="text-slate-500">({p.position})</span>
                      </span>
                    )) : <span className="text-xs text-slate-500">No players assigned.</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
