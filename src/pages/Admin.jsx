import { useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import Shield from '../components/Shield.jsx';
import StatsChart from '../components/StatsChart.jsx';

const TABS = [
  { id: 'overview', label: 'Overview', icon: 'fa-gauge-high' },
  { id: 'teams', label: 'Teams', icon: 'fa-users' },
  { id: 'players', label: 'Players', icon: 'fa-person-running' },
  { id: 'tournaments', label: 'Tournaments', icon: 'fa-trophy' },
  { id: 'matches', label: 'Matches & Scores', icon: 'fa-calendar-check' },
];

const input = 'bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-sm text-white focus:border-electric focus:outline-none';
const delBtn = 'px-2.5 py-1 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500 hover:text-white text-xs transition';
const thead = 'bg-obsidian/80 text-electric text-[11px] uppercase tracking-wider';

const formValues = (form) => Object.fromEntries(new FormData(form));

function confirmDelete(what) {
  return window.confirm(`Delete ${what}? This cannot be undone.`);
}

/* ---------- Overview ---------- */
function Overview() {
  const { teams, players, tournaments, matches, getTeamName } = useApp();
  const recent = matches.filter((m) => m.status === 'Completed').slice(-4).reverse();
  const upcoming = matches.filter((m) => m.status !== 'Completed').slice(0, 4);
  const stats = [
    { label: 'Total Teams', value: teams.length, tone: 'text-electric' },
    { label: 'Total Players', value: players.length, tone: 'text-royal' },
    { label: 'Tournaments', value: tournaments.length, tone: 'text-gold' },
    { label: 'Matches', value: matches.length, tone: 'text-emerald-400' },
  ];
  return (
    <>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((s) => (
          <div key={s.label} className="pro-card p-4 text-center">
            <div className={`font-display font-black text-4xl ${s.tone}`}>{s.value}</div>
            <div className="text-xs text-slate-400 uppercase tracking-wider">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="pro-card p-5">
          <h3 className="font-display font-bold text-lg uppercase text-electric mb-3">Player Performance</h3>
          {players.length
            ? <div className="relative h-64 w-full"><StatsChart players={players} limit={6} /></div>
            : <div className="text-sm text-slate-400 py-6 text-center">Add players to see performance charts.</div>}
        </div>
        <div className="space-y-4">
          <div className="pro-card p-4">
            <h3 className="font-display font-bold text-lg uppercase text-electric mb-2">Recent Match Results</h3>
            <div className="divide-y divide-white/5 text-sm">
              {recent.length ? recent.map((m) => (
                <div key={m.id} className="py-2 flex justify-between items-center">
                  <span>{getTeamName(m.teamAId)} vs {getTeamName(m.teamBId)}</span>
                  <b className="font-display text-lg text-electric">{m.scoreA} - {m.scoreB}</b>
                </div>
              )) : <div className="text-slate-400 py-2">No results yet.</div>}
            </div>
          </div>
          <div className="pro-card p-4">
            <h3 className="font-display font-bold text-lg uppercase text-electric mb-2">Live &amp; Upcoming Matches</h3>
            <div className="divide-y divide-white/5 text-sm">
              {upcoming.length ? upcoming.map((m) => (
                <div key={m.id} className="py-2 flex justify-between items-center">
                  <span>{getTeamName(m.teamAId)} vs {getTeamName(m.teamBId)}</span>
                  <span className="text-xs text-slate-400">{m.date} ({m.status})</span>
                </div>
              )) : <div className="text-slate-400 py-2">No upcoming matches.</div>}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/* ---------- Teams ---------- */
function TeamsAdmin() {
  const { teams, actions } = useApp();
  const onSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (await actions.addTeam(formValues(form))) form.reset();
  };
  return (
    <>
      <div className="pro-card p-5 mb-6">
        <h3 className="font-display font-bold text-xl uppercase text-electric mb-3">Add New Team</h3>
        <form onSubmit={onSubmit} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <input name="name" required placeholder="Team Name" className={input} />
          <input name="city" required placeholder="City" className={input} />
          <input name="coach" required placeholder="Coach Name" className={input} />
          <input name="captain" required placeholder="Captain Name" className={input} />
          <input name="year" type="number" required placeholder="Founded (year)" className={input} />
          <div className="flex gap-2">
            <input name="color" type="color" defaultValue="#00d2ff" className="bg-obsidian border border-white/15 rounded-xl h-10 w-14 p-1" />
            <button type="submit" className="btn-electric flex-1 rounded-xl text-sm">Add Team</button>
          </div>
        </form>
      </div>
      <div className="pro-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className={thead}>
              <tr><th className="text-left p-3.5">Team</th><th className="text-left p-3.5">City</th><th className="text-left p-3.5">Coach</th><th className="text-left p-3.5">Captain</th><th className="p-3.5">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {teams.length ? teams.map((t) => (
                <tr key={t.id} className="hover:bg-white/5">
                  <td className="p-3.5 font-semibold"><div className="flex items-center gap-2"><Shield team={t} size="w-6 h-6 text-[9px]" />{t.name}</div></td>
                  <td className="p-3.5">{t.city}</td>
                  <td className="p-3.5">{t.coach}</td>
                  <td className="p-3.5">{t.captain}</td>
                  <td className="p-3.5 text-center">
                    <button onClick={() => confirmDelete(`${t.name} and all of its matches`) && actions.deleteTeam(t.id)} className={delBtn}>Delete</button>
                  </td>
                </tr>
              )) : <tr><td colSpan="5" className="p-8 text-center text-slate-400">No teams yet. Add your first team above.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

/* ---------- Players ---------- */
function PlayersAdmin() {
  const { teams, players, actions, getTeamName } = useApp();
  const onSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (await actions.addPlayer(formValues(form))) form.reset();
  };
  return (
    <>
      <div className="pro-card p-5 mb-6">
        <h3 className="font-display font-bold text-xl uppercase text-electric mb-3">Add New Player</h3>
        {!teams.length ? (
          <div className="text-sm text-slate-400">Add a team first, then you can register players.</div>
        ) : (
          <form onSubmit={onSubmit} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input name="name" required placeholder="Player Name" className={input} />
            <input name="age" type="number" required placeholder="Age" className={input} />
            <select name="position" className={input}>
              <option value="Raider">Raider</option>
              <option value="Defender">Defender</option>
              <option value="All-Rounder">All-Rounder</option>
            </select>
            <input name="jersey" type="number" required placeholder="Jersey #" className={input} />
            <select name="teamId" className={input}>
              {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <input name="raidPts" type="number" min="0" defaultValue="0" placeholder="Raid Points" className={input} />
            <input name="tacklePts" type="number" min="0" defaultValue="0" placeholder="Tackle Points" className={input} />
            <input name="matches" type="number" min="0" defaultValue="0" placeholder="Matches Played" className={input} />
            <button type="submit" className="btn-electric rounded-xl text-sm py-2 sm:col-span-2 lg:col-span-4">Add Player</button>
          </form>
        )}
      </div>
      <div className="pro-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className={thead}>
              <tr><th className="text-left p-3.5">Name</th><th className="text-left p-3.5">Team</th><th className="p-3.5">Pos</th><th className="p-3.5">#</th><th className="p-3.5">Raid</th><th className="p-3.5">Tackle</th><th className="p-3.5">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {players.length ? players.map((p) => (
                <tr key={p.id} className="hover:bg-white/5">
                  <td className="p-3.5 font-semibold">{p.name}</td>
                  <td className="p-3.5 text-slate-300">{getTeamName(p.teamId)}</td>
                  <td className="p-3.5 text-center text-xs">{p.position}</td>
                  <td className="p-3.5 text-center">{p.jersey}</td>
                  <td className="p-3.5 text-center text-electric font-bold">{p.raidPts}</td>
                  <td className="p-3.5 text-center text-royal font-bold">{p.tacklePts}</td>
                  <td className="p-3.5 text-center"><button onClick={() => confirmDelete(p.name) && actions.deletePlayer(p.id)} className={delBtn}>Delete</button></td>
                </tr>
              )) : <tr><td colSpan="7" className="p-8 text-center text-slate-400">No players yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

/* ---------- Tournaments ---------- */
function TournamentRow({ tr }) {
  const { teams, actions, getTeamName } = useApp();
  const [status, setStatus] = useState(tr.status);
  const [winnerId, setWinnerId] = useState(tr.winnerId ? String(tr.winnerId) : '');
  const entrants = teams.filter((t) => tr.teamIds.includes(t.id));
  return (
    <tr className="hover:bg-white/5">
      <td className="p-3.5 font-semibold">{tr.name}</td>
      <td className="p-3.5 text-center">{tr.season}</td>
      <td className="p-3.5 text-center">
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="bg-obsidian border border-white/20 rounded-lg px-2 py-1 text-xs">
          <option value="Upcoming">Upcoming</option>
          <option value="Ongoing">Ongoing</option>
          <option value="Completed">Completed</option>
        </select>
      </td>
      <td className="p-3.5 text-center">
        <select value={winnerId} onChange={(e) => setWinnerId(e.target.value)} className="bg-obsidian border border-white/20 rounded-lg px-2 py-1 text-xs text-emerald-400">
          <option value="">—</option>
          {entrants.map((t) => <option key={t.id} value={t.id}>{getTeamName(t.id)}</option>)}
        </select>
      </td>
      <td className="p-3.5 text-center whitespace-nowrap">
        <button onClick={() => actions.updateTournament(tr.id, { status, winnerId: winnerId || null })} className="btn-electric px-3 py-1 rounded-lg text-xs mr-2">Save</button>
        <button onClick={() => confirmDelete(tr.name) && actions.deleteTournament(tr.id)} className={delBtn}>Delete</button>
      </td>
    </tr>
  );
}

function TournamentsAdmin() {
  const { teams, tournaments, actions } = useApp();
  const onSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const body = { ...Object.fromEntries(fd), teamIds: fd.getAll('teamIds') };
    if (await actions.addTournament(body)) form.reset();
  };
  return (
    <>
      <div className="pro-card p-5 mb-6">
        <h3 className="font-display font-bold text-xl uppercase text-electric mb-3">Create Tournament</h3>
        <form onSubmit={onSubmit} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <input name="name" required placeholder="Tournament Name" className={input} />
          <input name="season" required placeholder="Season (e.g. 2027)" className={input} />
          <input name="location" required placeholder="Location" className={input} />
          <input name="startDate" type="date" required className={input} />
          <input name="endDate" type="date" required className={input} />
          <select name="status" className={input}>
            <option value="Upcoming">Upcoming</option>
            <option value="Ongoing">Ongoing</option>
            <option value="Completed">Completed</option>
          </select>
          <div className="sm:col-span-2 lg:col-span-3 flex flex-wrap gap-3 items-center pt-1">
            <span className="text-xs text-slate-400">Teams:</span>
            {teams.length ? teams.map((t) => (
              <label key={t.id} className="text-xs flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" name="teamIds" value={t.id} defaultChecked className="accent-electric" />{t.name}
              </label>
            )) : <span className="text-xs text-slate-500">Add teams first to enter them in a tournament.</span>}
          </div>
          <button type="submit" className="btn-electric rounded-xl text-sm py-2 sm:col-span-2 lg:col-span-1">Create Tournament</button>
        </form>
      </div>
      <div className="pro-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className={thead}>
              <tr><th className="text-left p-3.5">Name</th><th className="p-3.5">Season</th><th className="p-3.5">Status</th><th className="p-3.5">Winner</th><th className="p-3.5">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {tournaments.length
                ? tournaments.map((tr) => <TournamentRow key={`${tr.id}-${tr.status}-${tr.winnerId}`} tr={tr} />)
                : <tr><td colSpan="5" className="p-8 text-center text-slate-400">No tournaments yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

/* ---------- Matches ---------- */
function MatchRow({ m }) {
  const { actions, getTeamName, getTournamentName } = useApp();
  const [scoreA, setScoreA] = useState(String(m.scoreA));
  const [scoreB, setScoreB] = useState(String(m.scoreB));
  const [status, setStatus] = useState(m.status);
  const score = 'w-16 bg-obsidian border border-white/20 rounded-lg px-2 py-1 text-center text-sm';
  return (
    <tr className="hover:bg-white/5">
      <td className="p-3.5">
        <div className="font-semibold">{getTeamName(m.teamAId)} vs {getTeamName(m.teamBId)}</div>
        <div className="text-xs text-slate-400">{getTournamentName(m.tournamentId)}</div>
      </td>
      <td className="p-3.5 text-center text-xs whitespace-nowrap">{m.date}<br />{m.time}</td>
      <td className="p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <input type="number" min="0" value={scoreA} onChange={(e) => setScoreA(e.target.value)} className={score} />
          <span className="text-slate-500">-</span>
          <input type="number" min="0" value={scoreB} onChange={(e) => setScoreB(e.target.value)} className={score} />
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="bg-obsidian border border-white/20 rounded-lg px-2 py-1 text-xs">
            <option value="Scheduled">Scheduled</option>
            <option value="Live">Live</option>
            <option value="Completed">Completed</option>
          </select>
          <button onClick={() => actions.updateMatch(m.id, { scoreA: scoreA === '' ? 0 : scoreA, scoreB: scoreB === '' ? 0 : scoreB, status })} className="btn-electric px-3 py-1 rounded-lg text-xs">Save</button>
        </div>
      </td>
      <td className="p-3.5 text-center">
        <button onClick={() => confirmDelete('this match') && actions.deleteMatch(m.id)} className={delBtn}>Del</button>
      </td>
    </tr>
  );
}

function MatchesAdmin() {
  const { teams, tournaments, matches, actions } = useApp();
  const onSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (await actions.addMatch(formValues(form))) form.reset();
  };
  return (
    <>
      <div className="pro-card p-5 mb-6">
        <h3 className="font-display font-bold text-xl uppercase text-electric mb-3">Schedule New Match</h3>
        {teams.length < 2 ? (
          <div className="text-sm text-slate-400">Add at least two teams before scheduling a match.</div>
        ) : (
          <form onSubmit={onSubmit} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <select name="tournamentId" className={input}>
              <option value="">Friendly Match</option>
              {tournaments.map((tr) => <option key={tr.id} value={tr.id}>{tr.name}</option>)}
            </select>
            <select name="teamAId" defaultValue={teams[0].id} className={input}>
              {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <select name="teamBId" defaultValue={teams[1].id} className={input}>
              {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <input name="date" type="date" required className={input} />
            <input name="time" type="time" defaultValue="19:30" required className={input} />
            <input name="venue" required placeholder="Venue" className={input} />
            <button type="submit" className="btn-electric rounded-xl text-sm py-2 sm:col-span-2 lg:col-span-3">Schedule Match</button>
          </form>
        )}
      </div>
      <div className="pro-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className={thead}>
              <tr><th className="text-left p-3.5">Match</th><th className="p-3.5">Date</th><th className="text-left p-3.5">Update Score &amp; Status</th><th className="p-3.5">Del</th></tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {matches.length
                ? matches.map((m) => <MatchRow key={`${m.id}-${m.scoreA}-${m.scoreB}-${m.status}`} m={m} />)
                : <tr><td colSpan="4" className="p-8 text-center text-slate-400">No matches scheduled yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

/* ---------- Dashboard shell ---------- */
export default function Admin() {
  const { isAdmin, authChecked } = useApp();
  const [params, setParams] = useSearchParams();
  const tab = TABS.some((t) => t.id === params.get('tab')) ? params.get('tab') : 'overview';

  if (!authChecked) return <div className="pro-card p-10 text-center text-slate-300 text-sm">Checking session…</div>;
  if (!isAdmin) return <Navigate to="/admin-login" replace />;

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h2 className="font-display font-black text-3xl uppercase flex items-center gap-2"><i className="fa-solid fa-gauge-high text-electric"></i>Admin Dashboard</h2>
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setParams({ tab: t.id })}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${tab === t.id ? 'btn-electric' : 'bg-card border border-white/15 text-slate-200 hover:border-electric'}`}
            >
              <i className={`fa-solid ${t.icon}`}></i>{t.label}
            </button>
          ))}
        </div>
      </div>
      {tab === 'overview' && <Overview />}
      {tab === 'teams' && <TeamsAdmin />}
      {tab === 'players' && <PlayersAdmin />}
      {tab === 'tournaments' && <TournamentsAdmin />}
      {tab === 'matches' && <MatchesAdmin />}
    </>
  );
}
