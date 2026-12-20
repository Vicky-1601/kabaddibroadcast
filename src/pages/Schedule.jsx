import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import Shield from '../components/Shield.jsx';

export default function Schedule() {
  const { matches, getTeam, getTeamName, getTournamentName } = useApp();
  const [filter, setFilter] = useState('All');

  const sorted = matches
    .filter((m) => filter === 'All' || m.status === filter)
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display font-black text-3xl uppercase flex items-center gap-2"><i className="fa-solid fa-calendar-days text-electric"></i>Match Schedule</h2>
          <p className="text-xs text-slate-400 mt-1">Filter fixtures by live, upcoming, or completed status.</p>
        </div>
        <div className="flex rounded-xl overflow-hidden border border-white/15 bg-card text-xs font-semibold">
          {['All', 'Live', 'Scheduled', 'Completed'].map((st) => (
            <button key={st} onClick={() => setFilter(st)} className={`px-3.5 py-2 transition ${filter === st ? 'btn-electric' : 'text-slate-300 hover:text-electric'}`}>{st}</button>
          ))}
        </div>
      </div>
      <div className="pro-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-obsidian/80 text-electric text-[11px] uppercase tracking-wider">
              <tr>
                <th className="text-left p-3.5">Date &amp; Time</th>
                <th className="text-left p-3.5">Tournament</th>
                <th className="text-left p-3.5">Fixture</th>
                <th className="text-left p-3.5">Venue</th>
                <th className="p-3.5">Score</th>
                <th className="p-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {sorted.length ? sorted.map((m) => (
                <tr key={m.id} className="hover:bg-white/5 transition">
                  <td className="p-3.5 whitespace-nowrap font-medium">{m.date}<div className="text-xs text-slate-400">{m.time} IST</div></td>
                  <td className="p-3.5 text-slate-300 text-xs uppercase tracking-wide">{getTournamentName(m.tournamentId)}</td>
                  <td className="p-3.5 font-semibold">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Shield team={getTeam(m.teamAId)} size="w-6 h-6 text-[9px]" />
                      <span>{getTeamName(m.teamAId)}</span>
                      <span className="text-electric text-xs font-bold mx-1">VS</span>
                      <Shield team={getTeam(m.teamBId)} size="w-6 h-6 text-[9px]" />
                      <span>{getTeamName(m.teamBId)}</span>
                    </div>
                  </td>
                  <td className="p-3.5 text-xs text-slate-400">{m.venue}</td>
                  <td className="p-3.5 text-center font-display font-black text-xl text-electric">{m.status === 'Scheduled' ? '—' : `${m.scoreA} - ${m.scoreB}`}</td>
                  <td className="p-3.5 text-center">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${m.status === 'Live' ? 'bg-red-500 text-white badge-live' : m.status === 'Completed' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30' : 'bg-sky-500/20 text-sky-300 border border-sky-400/30'}`}>{m.status}</span>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan="6" className="p-8 text-center text-slate-400">{matches.length ? 'No matches found for this filter.' : 'No matches scheduled yet.'}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
