import { useApp } from '../context/AppContext.jsx';
import Shield from '../components/Shield.jsx';
import Empty from '../components/Empty.jsx';
import StatsChart from '../components/StatsChart.jsx';
import { totalPts } from '../lib/utils.js';

export default function Statistics() {
  const { players, getTeam, getTeamName } = useApp();
  const sorted = [...players].sort((a, b) => totalPts(b) - totalPts(a));

  return (
    <>
      <div className="mb-6">
        <h2 className="font-display font-black text-3xl uppercase flex items-center gap-2"><i className="fa-solid fa-chart-column text-electric"></i>League Statistics</h2>
        <p className="text-xs text-slate-400 mt-1">Interactive breakdown of top raiders and defenders.</p>
      </div>
      {!players.length ? <Empty>No player statistics yet. Add players in the admin dashboard.</Empty> : (
        <>
          <div className="pro-card p-5 sm:p-6 mb-6">
            <h3 className="font-display font-bold text-lg text-electric uppercase tracking-wider mb-4">Top Performers (Raid vs Tackle Points)</h3>
            <div className="relative h-72 sm:h-80 w-full"><StatsChart players={players} limit={8} /></div>
          </div>
          <div className="pro-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-obsidian/80 text-electric text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="text-left p-3.5">Player</th>
                    <th className="text-left p-3.5">Team</th>
                    <th className="p-3.5">Position</th>
                    <th className="p-3.5">Matches</th>
                    <th className="p-3.5">Raid Pts</th>
                    <th className="p-3.5">Tackle Pts</th>
                    <th className="p-3.5">Total Pts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {sorted.map((p) => (
                    <tr key={p.id} className="hover:bg-white/5 transition">
                      <td className="p-3.5 font-semibold">{p.name}</td>
                      <td className="p-3.5 text-slate-300"><div className="flex items-center gap-2"><Shield team={getTeam(p.teamId)} size="w-5 h-5 text-[8px]" />{getTeamName(p.teamId)}</div></td>
                      <td className="p-3.5 text-center text-xs text-slate-400">{p.position}</td>
                      <td className="p-3.5 text-center">{p.matches}</td>
                      <td className="p-3.5 text-center text-electric font-bold">{p.raidPts}</td>
                      <td className="p-3.5 text-center text-royal font-bold">{p.tacklePts}</td>
                      <td className="p-3.5 text-center font-display font-black text-lg text-white">{totalPts(p)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </>
  );
}
