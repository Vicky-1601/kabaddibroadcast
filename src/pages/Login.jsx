import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

export default function Login() {
  const { user, userLogin, showToast } = useApp();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    const ok = await userLogin(String(fd.get('email')).trim(), String(fd.get('password')));
    setBusy(false);
    if (ok) {
      showToast('Welcome back!', 'success');
      navigate('/');
    }
  };

  const field = 'w-full bg-obsidian border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-electric transition';

  return (
    <div className="max-w-md mx-auto my-10 pro-card p-7 sm:p-8">
      <div className="text-center mb-6">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-electric/20 to-royal/20 border border-electric/35 flex items-center justify-center mb-3 shadow-lg shadow-electric/15">
          <i className="fa-solid fa-right-to-bracket text-electric text-2xl"></i>
        </div>
        <h2 className="font-display font-black text-3xl uppercase">Sign In</h2>
        <p className="text-xs text-slate-400 mt-1">Log in to your Kabaddi Pro account.</p>
      </div>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required autoComplete="email" className={field} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5" htmlFor="password">Password</label>
          <input id="password" name="password" type="password" required autoComplete="current-password" className={field} />
        </div>
        <button type="submit" disabled={busy} className="btn-electric w-full py-2.5 rounded-xl text-sm mt-2">{busy ? 'Signing in…' : 'Sign In'}</button>
      </form>
      <div className="text-center text-xs text-slate-400 mt-5 pt-4 border-t border-white/10">
        New here? <Link to="/register" className="text-electric font-semibold hover:underline">Create an account</Link>
      </div>
    </div>
  );
}
