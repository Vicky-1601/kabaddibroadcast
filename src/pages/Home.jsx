import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import Shield from '../components/Shield.jsx';
import RankMedal from '../components/RankMedal.jsx';
import Empty from '../components/Empty.jsx';
import { computeStandings } from '../lib/utils.js';

export default function Home() {
  const { teams, players, tournaments, matches, getTeam, getTeamName, getTournamentName } = useApp();
  const standings = computeStandings(teams, matches).slice(0, 4);
  const liveMatch =
    matches.find((m) => m.status === 'Live') ||
    [...matches].reverse().find((m) => m.status === 'Completed') ||
    matches[0];
  const featured = matches.filter((m) => m.status === 'Live' || m.status === 'Scheduled').slice(0, 4);
  const ongoing = tournaments.find((t) => t.status === 'Ongoing');

  const kpis = [
    { label: 'Teams', value: teams.length, icon: 'fa-shield-halved', tone: 'bg-electric/15 text-electric' },
    { label: 'Pro Players', value: players.length, icon: 'fa-person-running', tone: 'bg-royal/15 text-royal' },
    { label: 'Tournaments', value: tournaments.length, icon: 'fa-trophy', tone: 'bg-gold/15 text-gold' },
    { label: 'Total Matches', value: matches.length, icon: 'fa-calendar-check', tone: 'bg-emerald-500/15 text-emerald-400' },
  ];

  return (
    <>
      <section className="pro-card p-6 sm:p-10 mb-8 relative overflow-hidden">
        <div className="absolute -top-24 -left-16 w-80 h-80 rounded-full bg-electric/15 blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -right-16 w-80 h-80 rounded-full bg-royal/15 blur-3xl pointer-events-none"></div>
        <div className="relative grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] px-3.5 py-1.5 rounded-full bg-electric/10 text-electric border border-electric/30 mb-4">
              <i className="fa-solid fa-fire text-gold"></i>
              {ongoing ? `Official ${ongoing.name} ${ongoing.season} Broadcast Hub` : 'Official Broadcast Hub'}
            </span>
            <h1 className="font-display font-black text-4xl sm:text-6xl uppercase leading-[0.98] tracking-tight mb-4">
              Command Every Raid.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-electric via-sky-300 to-royal">Own The Mat.</span>
            </h1>
            <p className="text-slate-300 text-sm sm:text-base max-w-xl mb-6 leading-relaxed">
              Broadcast-grade Kabaddi tournament management featuring real-time scoreboards, automated standings, player raid &amp; tackle analytics, and full Admin CRUD controls.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/live" className="btn-electric px-5 py-2.5 rounded-xl flex items-center gap-2 text-sm">
                <i className="fa-solid fa-tower-broadcast"></i>Live Scores
              </Link>
              <Link to="/schedule" className="px-5 py-2.5 rounded-xl border border-white/15 bg-white/5 text-white hover:border-electric/50 hover:text-electric font-semibold text-sm flex items-center gap-2 transition">
                <i className="fa-solid fa-calendar-days"></i>Match Schedule
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            {liveMatch && (
              <div className="rounded-2xl bg-[#040918]/90 border border-electric/30 p-5 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-red-500 via-electric to-royal"></div>
                <div className="flex items-center justify-between text-xs mb-4">
                  <span className="text-slate-300 font-semibold uppercase tracking-wider">{getTournamentName(liveMatch.tournamentId)}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${liveMatch.status === 'Live' ? 'bg-red-500 text-white badge-live' : liveMatch.status === 'Completed' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-sky-500/20 text-sky-300'}`}>
                    {liveMatch.status === 'Live' ? '● LIVE NOW' : liveMatch.status}
                  </span>
                </div>
                <div className="grid grid-cols-3 items-center text-center gap-2 py-2">
                  <div className="flex flex-col items-center gap-2">
                    <Shield team={getTeam(liveMatch.teamAId)} size="w-12 h-12 text-lg" />
                    <div className="font-display font-bold text-base uppercase leading-tight">{getTeamName(liveMatch.teamAId)}</div>
                  </div>
                  <div>
                    <div className="font-display font-black text-4xl sm:text-5xl text-electric tracking-wider">
                      {liveMatch.scoreA}<span className="text-slate-500 mx-1">:</span>{liveMatch.scoreB}
                    </div>
                    <div className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">Match Score</div>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <Shield team={getTeam(liveMatch.teamBId)} size="w-12 h-12 text-lg" />
                    <div className="font-display font-bold text-base uppercase leading-tight">{getTeamName(liveMatch.teamBId)}</div>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
                  <span><i className="fa-solid fa-location-dot text-electric mr-1"></i>{liveMatch.venue}</span>
                  <span className="font-semibold text-slate-300">{liveMatch.time} IST</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {kpis.map((k) => (
          <div key={k.label} className="pro-card pro-card-lift p-5 flex items-center gap-4">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-lg ${k.tone}`}><i className={`fa-solid ${k.icon}`}></i></div>
            <div>
              <div className="font-display font-black text-3xl leading-none text-white">{k.value}</div>
              <div className="text-[11px] text-slate-400 uppercase tracking-wider mt-1">{k.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-extrabold text-2xl uppercase flex items-center gap-2"><i className="fa-solid fa-bolt text-electric"></i>Live &amp; Upcoming Fixtures</h2>
            <Link to="/schedule" className="text-xs font-semibold text-electric hover:underline">View All →</Link>
          </div>
          {featured.length ? featured.map((m) => (
            <div key={m.id} className="pro-card pro-card-lift p-4">
              <div className="flex items-center justify-between text-xs mb-2.5">
                <span className="text-slate-400 font-semibold uppercase tracking-wide">{getTournamentName(m.tournamentId)}</span>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${m.status === 'Live' ? 'bg-red-500 text-white badge-live' : 'bg-sky-500/15 text-sky-300 border border-sky-400/30'}`}>{m.status}</span>
              </div>
              <div className="grid grid-cols-3 items-center py-1.5">
                <div className="flex items-center gap-2.5">
                  <Shield team={getTeam(m.teamAId)} size="w-8 h-8 text-xs" />
                  <span className="font-display font-bold text-lg uppercase leading-none">{getTeamName(m.teamAId)}</span>
                </div>
                <div className="text-center font-display font-black text-2xl text-electric">
                  {m.status === 'Scheduled' ? <span className="text-slate-400 text-lg">VS</span> : `${m.scoreA} - ${m.scoreB}`}
                </div>
                <div className="flex items-center justify-end gap-2.5 text-right">
                  <span className="font-display font-bold text-lg uppercase leading-none">{getTeamName(m.teamBId)}</span>
                  <Shield team={getTeam(m.teamBId)} size="w-8 h-8 text-xs" />
                </div>
              </div>
              <div className="text-[11px] text-slate-400 mt-2 pt-2 border-t border-white/5 flex items-center justify-between">
                <span><i className="fa-solid fa-location-dot text-electric mr-1"></i>{m.venue}</span>
                <span>{m.date} • {m.time}</span>
              </div>
            </div>
          )) : <Empty className="p-6">No upcoming matches scheduled.</Empty>}
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-extrabold text-2xl uppercase flex items-center gap-2"><i className="fa-solid fa-ranking-star text-gold"></i>Top 4 Playoff Zone</h2>
            <Link to="/leaderboard" className="text-xs font-semibold text-electric hover:underline">Full Table →</Link>
          </div>
          {standings.length ? (
            <div className="pro-card overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-obsidian/70 text-electric text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="p-3 text-center">#</th>
                    <th className="text-left p-3">Team</th>
                    <th className="p-3">P</th>
                    <th className="p-3">W</th>
                    <th className="p-3">Pts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {standings.map((t, idx) => (
                    <tr key={t.id} className="hover:bg-white/5 transition">
                      <td className="p-3 text-center"><RankMedal index={idx} /></td>
                      <td className="p-3 font-semibold">
                        <div className="flex items-center gap-2">
                          <Shield team={t} size="w-7 h-7 text-[10px]" />
                          <span className="truncate max-w-[130px]">{t.name}</span>
                        </div>
                      </td>
                      <td className="p-3 text-center text-slate-300">{t.played}</td>
                      <td className="p-3 text-center text-emerald-400 font-semibold">{t.wins}</td>
                      <td className="p-3 text-center font-display font-black text-lg text-electric">{t.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Empty className="p-6">No teams registered yet.</Empty>}
        </div>
      </div>
    </>
  );
}
