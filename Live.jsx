import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import Shield from '../components/Shield.jsx';
import Empty from '../components/Empty.jsx';

export default function Live() {
  const { matches, isAdmin, refresh, showToast, getTeam, getTeamName, getTournamentName } = useApp();

  const liveAndRecent = matches
    .filter((m) => m.status === 'Live' || m.status === 'Completed')
    .sort((a, b) => (a.status === 'Live' ? -1 : 1) - (b.status === 'Live' ? -1 : 1) || b.date.localeCompare(a.date));

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display font-black text-3xl uppercase flex items-center gap-2"><i className="fa-solid fa-tower-broadcast text-red-500 badge-live"></i>Live Broadcast Scores</h2>
          <p className="text-xs text-slate-400 mt-1">Real-time match scorecards &amp; recent full-time results. Updates automatically.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={async () => { await refresh(); showToast('Scores refreshed.', 'info'); }} className="px-3.5 py-2 rounded-xl border border-white/15 bg-card text-xs font-semibold text-slate-200 hover:border-electric transition">
            <i className="fa-solid fa-rotate mr-1.5"></i>Refresh
          </button>
          {isAdmin && <Link to="/admin?tab=matches" className="btn-electric text-xs px-3.5 py-2 rounded-xl">Update Scores</Link>}
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-5">
        {liveAndRecent.length ? liveAndRecent.map((m) => (
          <div key={m.id} className="pro-card p-6 relative overflow-hidden">
            <div className={`absolute top-0 inset-x-0 h-1 ${m.status === 'Live' ? 'bg-gradient-to-r from-red-500 via-orange-400 to-red-500' : 'bg-gradient-to-r from-electric/60 to-royal/60'}`}></div>
            <div className="flex items-center justify-between mb-5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{getTournamentName(m.tournamentId)}</span>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${m.status === 'Live' ? 'bg-red-500 text-white badge-live' : 'bg-slate-700/70 text-slate-200'}`}>{m.status === 'Live' ? '● LIVE' : 'FULL TIME'}</span>
            </div>
            <div className="grid grid-cols-3 items-center text-center py-2">
              <div className="flex flex-col items-center gap-2">
                <Shield team={getTeam(m.teamAId)} size="w-12 h-12 text-base" />
                <div className="font-display font-bold text-lg uppercase leading-tight">{getTeamName(m.teamAId)}</div>
              </div>
              <div className="font-display font-black text-4xl sm:text-5xl text-electric">{m.scoreA} <span className="text-slate-600">-</span> {m.scoreB}</div>
              <div className="flex flex-col items-center gap-2">
                <Shield team={getTeam(m.teamBId)} size="w-12 h-12 text-base" />
                <div className="font-display font-bold text-lg uppercase leading-tight">{getTeamName(m.teamBId)}</div>
              </div>
            </div>
            <div className="text-xs text-slate-400 text-center mt-4 pt-3 border-t border-white/10">
              <i className="fa-solid fa-location-dot text-electric mr-1"></i>{m.venue} • {m.date} {m.time} IST
            </div>
          </div>
        )) : <Empty className="col-span-full">No live or completed matches yet.</Empty>}
      </div>
    </>
  );
}
