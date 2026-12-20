import { useApp } from '../context/AppContext.jsx';
import Shield from '../components/Shield.jsx';
import Empty from '../components/Empty.jsx';
import { computeStandings } from '../lib/utils.js';

export default function Tournaments() {
  const { teams, tournaments, matches, getTeamName } = useApp();

  return (
    <>
      <div className="mb-6">
        <h2 className="font-display font-black text-3xl uppercase flex items-center gap-2"><i className="fa-solid fa-trophy text-gold"></i>Tournaments</h2>
        <p className="text-xs text-slate-400 mt-1">Season brackets, champions, and live auto-calculated tables.</p>
      </div>
      {!tournaments.length ? <Empty>No tournaments created yet.</Empty> : (
        <div className="space-y-6">
          {tournaments.map((tr) => {
            const tMatches = matches.filter((m) => m.tournamentId === tr.id);
            const standings = computeStandings(teams, tMatches, tr.teamIds);
            return (
              <div key={tr.id} className="pro-card p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                  <div>
                    <h3 className="font-display font-black text-2xl sm:text-3xl uppercase">{tr.name} <span className="text-slate-400 font-semibold text-xl">({tr.season})</span></h3>
                    <p className="text-xs text-slate-400 mt-1"><i className="fa-solid fa-location-dot text-electric mr-1"></i>{tr.location} • {tr.startDate} to {tr.endDate}</p>
                  </div>
                  <span className={`px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${tr.status === 'Completed' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30' : tr.status === 'Ongoing' ? 'bg-electric/20 text-electric border border-electric/30' : 'bg-slate-600/40 text-slate-200'}`}>{tr.status}</span>
                </div>
                {tr.winnerId && (
                  <div className="mb-4 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500/20 to-yellow-500/10 border border-amber-400/40 text-amber-300 text-sm font-bold flex items-center gap-2">
                    <i className="fa-solid fa-crown text-gold"></i>Champion: {getTeamName(tr.winnerId)}
                  </div>
                )}
                {standings.length ? (
                  <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-sm">
                      <thead className="bg-obsidian/80 text-electric text-[11px] uppercase tracking-wider">
                        <tr><th className="text-left p-3">Team</th><th className="p-3">P</th><th className="p-3">W</th><th className="p-3">L</th><th className="p-3">D</th><th className="p-3">Pts</th></tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {standings.map((s) => (
                          <tr key={s.id} className="hover:bg-white/5">
                            <td className="p-3 font-semibold"><div className="flex items-center gap-2"><Shield team={s} size="w-6 h-6 text-[9px]" />{s.name}</div></td>
                            <td className="p-3 text-center">{s.played}</td>
                            <td className="p-3 text-center text-emerald-400">{s.wins}</td>
                            <td className="p-3 text-center text-red-400">{s.losses}</td>
                            <td className="p-3 text-center">{s.draws}</td>
                            <td className="p-3 text-center font-display font-black text-lg text-electric">{s.points}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : <div className="text-sm text-slate-400">No teams have been added to this tournament.</div>}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
