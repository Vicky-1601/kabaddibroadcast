import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

export default function AdminLogin() {
  const { isAdmin, login, showToast } = useApp();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  if (isAdmin) return <Navigate to="/admin" replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    const ok = await login(String(form.get('username')).trim(), String(form.get('password')));
    setBusy(false);
    if (ok) {
      showToast('Welcome back, Admin!', 'success');
      navigate('/admin');
    }
  };

  const field = 'w-full bg-obsidian border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-electric transition';

  return (
    <div className="max-w-md mx-auto my-10 pro-card p-7 sm:p-8">
      <div className="text-center mb-6">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-electric/20 to-royal/20 border border-electric/35 flex items-center justify-center mb-3 shadow-lg shadow-electric/15">
          <i className="fa-solid fa-lock text-electric text-2xl"></i>
        </div>
        <h2 className="font-display font-black text-3xl uppercase">Admin Control Center</h2>
        <p className="text-xs text-slate-400 mt-1">Sign in to manage teams, players, tournaments &amp; live scores.</p>
      </div>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5" htmlFor="username">Username</label>
          <input id="username" name="username" type="text" required autoComplete="username" className={field} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5" htmlFor="password">Password</label>
          <input id="password" name="password" type="password" required autoComplete="current-password" className={field} />
        </div>
        <button type="submit" disabled={busy} className="btn-electric w-full py-2.5 rounded-xl text-sm mt-2">{busy ? 'Signing in…' : 'Sign In'}</button>
      </form>
    </div>
  );
}
