import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

export default function Register() {
  const { user, register, showToast } = useApp();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');

  if (user) return <Navigate to="/" replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const password = String(fd.get('password'));
    if (password !== String(fd.get('confirm'))) {
      setFormError('Passwords do not match.');
      return;
    }
    setFormError('');
    setBusy(true);
    const ok = await register({
      name: String(fd.get('name')).trim(),
      email: String(fd.get('email')).trim(),
      password,
    });
    setBusy(false);
    if (ok) {
      showToast('Account created. Welcome to Kabaddi Pro!', 'success');
      navigate('/');
    }
  };

  const field = 'w-full bg-obsidian border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-electric transition';

  return (
    <div className="max-w-md mx-auto my-10 pro-card p-7 sm:p-8">
      <div className="text-center mb-6">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-electric/20 to-royal/20 border border-electric/35 flex items-center justify-center mb-3 shadow-lg shadow-electric/15">
          <i className="fa-solid fa-user-plus text-electric text-2xl"></i>
        </div>
        <h2 className="font-display font-black text-3xl uppercase">Create Account</h2>
        <p className="text-xs text-slate-400 mt-1">Register to join the Kabaddi Pro community.</p>
      </div>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5" htmlFor="name">Full name</label>
          <input id="name" name="name" type="text" required maxLength={80} autoComplete="name" className={field} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required autoComplete="email" className={field} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5" htmlFor="password">Password</label>
          <input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className={field} />
          <p className="text-[11px] text-slate-500 mt-1">At least 8 characters.</p>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5" htmlFor="confirm">Confirm password</label>
          <input id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" className={field} />
        </div>
        {formError && <div className="text-xs text-red-300 bg-red-950/60 border border-red-400/40 rounded-lg px-3 py-2">{formError}</div>}
        <button type="submit" disabled={busy} className="btn-electric w-full py-2.5 rounded-xl text-sm mt-2">{busy ? 'Creating account…' : 'Create Account'}</button>
      </form>
      <div className="text-center text-xs text-slate-400 mt-5 pt-4 border-t border-white/10">
        Already registered? <Link to="/login" className="text-electric font-semibold hover:underline">Sign in</Link>
      </div>
    </div>
  );
}
