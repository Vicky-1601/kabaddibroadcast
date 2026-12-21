import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { initials } from '../lib/utils.js';

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/teams', label: 'Teams' },
  { to: '/players', label: 'Players' },
  { to: '/tournaments', label: 'Tournaments' },
  { to: '/schedule', label: 'Schedule', mobileLabel: 'Match Schedule' },
  { to: '/live', label: 'Live Scores', live: true },
  { to: '/statistics', label: 'Statistics' },
  { to: '/leaderboard', label: 'Leaderboard' },
];

function Ticker() {
  const { matches, getTeamName } = useApp();
  const live = matches.filter((m) => m.status === 'Live');
  const upcoming = matches.filter((m) => m.status === 'Scheduled');
  const done = matches.filter((m) => m.status === 'Completed').reverse();
  const items = [...live, ...upcoming, ...done].slice(0, 16);

  if (!items.length) {
    return <div className="text-slate-400">No matches scheduled yet.</div>;
  }

  const renderRow = (prefix) => items.map((m, i) => {
    const badge = m.status === 'Live'
      ? <span className="text-red-400 font-bold">● LIVE</span>
      : m.status === 'Completed'
        ? <span className="text-emerald-400 font-semibold">FT</span>
        : <span className="text-sky-400 font-semibold">{m.date.slice(5)}</span>;
    return (
      <Link key={`${prefix}-${i}`} to={m.status === 'Live' ? '/live' : '/schedule'} className="inline-flex items-center gap-2 text-slate-300 hover:text-white transition">
        {badge}
        <span className="font-semibold">{initials(getTeamName(m.teamAId))}</span>
        {m.status === 'Scheduled' ? 'VS' : <span className="text-white font-bold">{m.scoreA}-{m.scoreB}</span>}
        <span className="font-semibold">{initials(getTeamName(m.teamBId))}</span>
        <span className="text-slate-600 ml-2">|</span>
      </Link>
    );
  });

  return <div className="ticker-track scrolling">{renderRow('a')}{renderRow('b')}</div>;
}

function AuthActions({ onNavigate }) {
  const { isAdmin, logout, user, userLogout, showToast } = useApp();
  const navigate = useNavigate();
  const ghost = 'px-3 py-2 rounded-xl border border-white/15 text-slate-200 hover:border-electric hover:text-electric text-xs font-semibold transition';
  const out = 'px-3 py-2 rounded-xl border border-white/15 text-slate-200 hover:border-red-400 hover:text-red-300 text-xs font-semibold transition';

  return (
    <>
      {isAdmin && (
        <>
          <Link to="/admin" onClick={onNavigate} className="btn-electric text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5">
            <i className="fa-solid fa-gauge-high"></i>Dashboard
          </Link>
          <button
            onClick={async () => { await logout(); showToast('Admin logged out.', 'info'); onNavigate?.(); navigate('/'); }}
            className={out}
          >
            Admin Logout
          </button>
        </>
      )}
      {user && (
        <>
          <span className="text-xs text-slate-300 flex items-center gap-1.5 max-w-[140px]">
            <i className="fa-solid fa-circle-user text-electric"></i>
            <span className="truncate">{user.name}</span>
          </span>
          <button
            onClick={async () => { await userLogout(); showToast('Logged out successfully.', 'info'); onNavigate?.(); navigate('/'); }}
            className={out}
          >
            Logout
          </button>
        </>
      )}
      {!user && (
        <>
          <Link to="/login" onClick={onNavigate} className={ghost}>Sign In</Link>
          <Link to="/register" onClick={onNavigate} className="btn-electric text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5">
            <i className="fa-solid fa-user-plus"></i>Register
          </Link>
        </>
      )}
    </>
  );
}

function Toasts() {
  const { toasts } = useApp();
  const colors = {
    success: 'bg-emerald-950/95 border-emerald-400/70 text-emerald-100',
    error: 'bg-red-950/95 border-red-400/70 text-red-100',
    info: 'bg-slate-900/95 border-electric/70 text-slate-100',
  };
  const icons = {
    success: 'fa-circle-check text-emerald-400',
    error: 'fa-circle-exclamation text-red-400',
    info: 'fa-circle-info text-electric',
  };
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full px-4 pointer-events-none">
      {toasts.map((t) => (
        <div key={t.id} className={`pointer-events-auto border rounded-xl px-4 py-3 shadow-2xl backdrop-blur-md flex items-center gap-3 text-sm ${colors[t.type] || colors.info}`}>
          <i className={`fa-solid ${icons[t.type] || icons.info} text-base`}></i>
          <span className="flex-1">{t.message}</span>
        </div>
      ))}
    </div>
  );
}

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const { loaded, error, refresh } = useApp();

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);

  const navClass = ({ isActive }) =>
    `nav-btn px-3 py-2 rounded-lg text-slate-300 hover:text-electric transition ${isActive ? 'active' : ''}`;
  const mobileNavClass = ({ isActive }) =>
    `nav-btn text-left px-3 py-2.5 rounded-lg hover:text-electric ${isActive ? 'active' : ''}`;

  return (
    <div className="min-h-screen flex flex-col">
      <Toasts />

      {/* Top Broadcast Ticker Bar */}
      <div className="bg-[#02050d] border-b border-white/10 text-xs">
        <div className="max-w-7xl mx-auto flex items-center">
          <div className="bg-gradient-to-r from-red-600 to-rose-500 text-white font-display font-bold tracking-wider px-3 sm:px-4 py-1.5 flex items-center gap-1.5 shrink-0 z-10">
            <span className="w-1.5 h-1.5 rounded-full bg-white badge-live"></span>
            <span>LIVE FEED</span>
          </div>
          <div className="ticker-wrap flex-1 py-1.5 px-3">
            <Ticker />
          </div>
        </div>
      </div>

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-obsidian/90 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-3">
            <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-electric to-royal flex items-center justify-center text-obsidian shadow-lg shadow-electric/25 group-hover:scale-105 transition">
                <i className="fa-solid fa-bolt text-lg"></i>
              </span>
              <div className="text-left leading-none">
                <div className="font-display font-black text-2xl tracking-wide text-white">KABADDI <span className="text-electric">PRO</span></div>
                <div className="text-[9px] font-semibold tracking-[0.22em] text-slate-400 uppercase mt-0.5">Broadcast League Hub</div>
              </div>
            </Link>

            <nav className="hidden xl:flex items-center gap-0.5 text-[13px] font-semibold">
              {NAV.map((n) => (
                <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `${navClass({ isActive })} ${n.live ? 'flex items-center gap-1.5' : ''}`}>
                  {n.live && <span className="w-2 h-2 rounded-full bg-red-500 badge-live"></span>}
                  {n.label}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden sm:flex items-center gap-2"><AuthActions /></div>
              <button onClick={() => setMenuOpen((o) => !o)} className="xl:hidden p-2.5 rounded-xl border border-electric/30 text-electric hover:bg-electric/10 transition" aria-label="Toggle Menu">
                <i className="fa-solid fa-bars text-base"></i>
              </button>
            </div>
          </div>
        </div>

        {menuOpen && (
          <div className="xl:hidden border-t border-white/10 bg-obsidian/95 backdrop-blur-xl px-4 py-4 space-y-2">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm font-medium">
              {NAV.map((n) => (
                <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `${mobileNavClass({ isActive })} ${n.live ? 'flex items-center gap-1.5' : ''}`}>
                  {n.live && <span className="w-2 h-2 rounded-full bg-red-500 badge-live"></span>}
                  {n.mobileLabel || n.label}
                </NavLink>
              ))}
            </div>
            <div className="pt-3 mt-2 border-t border-white/10 flex flex-wrap gap-2"><AuthActions onNavigate={() => setMenuOpen(false)} /></div>
          </div>
        )}
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {!loaded ? (
          <div className="pro-card p-10 text-center text-slate-300">
            <i className="fa-solid fa-circle-notch fa-spin text-electric text-2xl mb-3"></i>
            <div className="text-sm">Loading broadcast data…</div>
          </div>
        ) : (
          <>
            {error && (
              <div className="mb-6 rounded-xl border border-red-400/50 bg-red-950/60 text-red-100 px-4 py-3 text-sm flex flex-wrap items-center justify-between gap-3">
                <span><i className="fa-solid fa-circle-exclamation mr-2 text-red-400"></i>Could not load league data: {error}</span>
                <button onClick={refresh} className="px-3 py-1.5 rounded-lg border border-red-300/40 hover:bg-red-500/20 text-xs font-semibold transition">Retry</button>
              </div>
            )}
            <div className="page-fade" key={pathname}><Outlet /></div>
          </>
        )}
      </main>

      <footer className="border-t border-white/10 bg-[#02050d] py-6 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <i className="fa-solid fa-bolt text-electric"></i>
            <span>&copy; {new Date().getFullYear()} <strong className="text-white">KABADDI <span className="text-electric">PRO</span></strong> Broadcast Tournament Management System</span>
          </div>
          <div className="flex items-center gap-4"><span>Live data from the league database</span><Link to="/admin-login" className="text-slate-300 hover:text-electric underline underline-offset-4 transition">Admin</Link></div>
        </div>
      </footer>
    </div>
  );
}
