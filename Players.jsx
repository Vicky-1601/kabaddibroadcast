import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import Shield from '../components/Shield.jsx';
import Empty from '../components/Empty.jsx';
import { totalPts } from '../lib/utils.js';

export default function Players() {
  const { players, getTeam, getTeamName } = useApp();
  const [search, setSearch] = useState('');
  const [pos, setPos] = useState('All');

  const q = search.trim().toLowerCase();
  const filtered = players
    .filter((p) => pos === 'All' || p.position === pos)
    .filter((p) => !q || p.name.toLowerCase().includes(q) || getTeamName(p.teamId).toLowerCase().includes(q))
    .sort((a, b) => totalPts(b) - totalPts(a));

  return (
    <>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display font-black text-3xl uppercase flex items-center gap-2"><i className="fa-solid fa-person-running text-electric"></i>Player Profiles</h2>
          <p className="text-xs text-slate-400 mt-1">Search by name or team and compare raid vs tackle dominance.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <i className="fa-solid fa-magnifying-glass text-slate-400 text-xs absolute left-3 top-1/2 -translate-y-1/2"></i>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search player or team..."
              className="bg-card border border-white/15 rounded-xl pl-8 pr-3 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-electric w-56"
            />
          </div>
          <div className="flex rounded-xl overflow-hidden border border-white/15 bg-card text-xs font-semibold">
            {['All', 'Raider', 'Defender', 'All-Rounder'].map((p) => (
              <button key={p} onClick={() => setPos(p)} className={`px-3 py-2 transition ${pos === p ? 'btn-electric' : 'text-slate-300 hover:text-electric'}`}>{p}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filtered.length ? filtered.map((p) => {
          const total = totalPts(p);
          const raidPct = total > 0 ? Math.round((p.raidPts / total) * 100) : 50;
          const tacklePct = 100 - raidPct;
          return (
            <div key={p.id} className="pro-card pro-card-lift p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-electric/15 text-electric border border-electric/30">{p.position}</span>
                  <span className="font-display font-black text-xl text-slate-500">#{p.jersey}</span>
                </div>
                <h3 className="font-display font-bold text-2xl uppercase leading-tight">{p.name}</h3>
                <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1 mb-4">
                  <Shield team={getTeam(p.teamId)} size="w-5 h-5 text-[8px]" />
                  <span>{getTeamName(p.teamId)} • Age {p.age}</span>
                </div>
              </div>
              <div>
                <div className="grid grid-cols-3 text-center bg-obsidian/80 rounded-xl p-2.5 border border-white/5 mb-2.5">
                  <div><div className="font-display font-black text-xl text-electric">{p.raidPts}</div><div className="text-[9px] text-slate-400 uppercase tracking-wider">Raid</div></div>
                  <div><div className="font-display font-black text-xl text-royal">{p.tacklePts}</div><div className="text-[9px] text-slate-400 uppercase tracking-wider">Tackle</div></div>
                  <div><div className="font-display font-black text-xl text-white">{total}</div><div className="text-[9px] text-slate-400 uppercase tracking-wider">Total</div></div>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden flex bg-slate-800" title={`Raid ${raidPct}% vs Tackle ${tacklePct}%`}>
                  <div className="bg-electric h-full" style={{ width: `${raidPct}%` }}></div>
                  <div className="bg-royal h-full" style={{ width: `${tacklePct}%` }}></div>
                </div>
                <div className="flex justify-between text-[9px] text-slate-400 mt-1 uppercase tracking-wider">
                  <span>Raid {raidPct}%</span>
                  <span>Tackle {tacklePct}%</span>
                </div>
              </div>
            </div>
          );
        }) : (
          <Empty className="col-span-full">{players.length ? 'No players match your search.' : 'No players registered yet.'}</Empty>
        )}
      </div>
    </>
  );
}
