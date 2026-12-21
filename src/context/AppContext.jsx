import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../lib/api.js';
import { FREE_AGENT } from '../lib/utils.js';

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

const POLL_MS = 15000;
const EMPTY = { teams: [], players: [], tournaments: [], matches: [] };

export function AppProvider({ children }) {
  const [data, setData] = useState(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [user, setUser] = useState(null);
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  const showToast = useCallback((message, type = 'success') => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const next = await api.get('/api/data');
      setData((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    refresh();
    const id = setInterval(() => { if (!document.hidden) refresh(); }, POLL_MS);
    return () => clearInterval(id);
  }, [refresh]);

  useEffect(() => {
    Promise.all([
      api.get('/api/auth/me').then((r) => setIsAdmin(Boolean(r.isAdmin))).catch(() => {}),
      api.get('/api/users/me').then((r) => setUser(r.user)).catch(() => {}),
    ]).finally(() => setAuthChecked(true));
  }, []);

  const run = useCallback(async (fn, okMessage) => {
    try {
      await fn();
      await refresh();
      if (okMessage) showToast(okMessage, 'success');
      return true;
    } catch (e) {
      if (e.status === 401) setIsAdmin(false);
      showToast(e.message, 'error');
      return false;
    }
  }, [refresh, showToast]);

  const login = useCallback(async (username, password) => {
    try {
      await api.post('/api/auth/login', { username, password });
      setIsAdmin(true);
      return true;
    } catch (e) {
      showToast(e.message, 'error');
      return false;
    }
  }, [showToast]);

  const logout = useCallback(async () => {
    try { await api.post('/api/auth/logout'); } catch { /* ignore */ }
    setIsAdmin(false);
  }, []);

  const register = useCallback(async (body) => {
    try {
      const r = await api.post('/api/users/register', body);
      setUser(r.user);
      return true;
    } catch (e) {
      showToast(e.message, 'error');
      return false;
    }
  }, [showToast]);

  const userLogin = useCallback(async (email, password) => {
    try {
      const r = await api.post('/api/users/login', { email, password });
      setUser(r.user);
      return true;
    } catch (e) {
      showToast(e.message, 'error');
      return false;
    }
  }, [showToast]);

  const userLogout = useCallback(async () => {
    try { await api.post('/api/users/logout'); } catch { /* ignore */ }
    setUser(null);
  }, []);

  const teamMap = useMemo(() => new Map(data.teams.map((t) => [t.id, t])), [data.teams]);
  const getTeam = useCallback((id) => teamMap.get(Number(id)) || FREE_AGENT, [teamMap]);
  const getTeamName = useCallback((id) => getTeam(id).name, [getTeam]);
  const getTournamentName = useCallback(
    (id) => data.tournaments.find((t) => t.id === Number(id))?.name || 'Friendly Match',
    [data.tournaments],
  );

  const actions = useMemo(() => ({
    addTeam: (b) => run(() => api.post('/api/teams', b), 'Team added.'),
    deleteTeam: (id) => run(() => api.del(`/api/teams/${id}`), 'Team deleted.'),
    addPlayer: (b) => run(() => api.post('/api/players', b), 'Player added.'),
    deletePlayer: (id) => run(() => api.del(`/api/players/${id}`), 'Player deleted.'),
    addTournament: (b) => run(() => api.post('/api/tournaments', b), 'Tournament created.'),
    updateTournament: (id, b) => run(() => api.patch(`/api/tournaments/${id}`, b), 'Tournament updated.'),
    deleteTournament: (id) => run(() => api.del(`/api/tournaments/${id}`), 'Tournament deleted.'),
    addMatch: (b) => run(() => api.post('/api/matches', b), 'Match scheduled.'),
    updateMatch: (id, b) => run(() => api.patch(`/api/matches/${id}`, b), 'Score updated. Live feed and leaderboard refreshed.'),
    deleteMatch: (id) => run(() => api.del(`/api/matches/${id}`), 'Match deleted.'),
  }), [run]);

  const value = {
    ...data, loaded, error, refresh,
    isAdmin, authChecked, login, logout,
    user, register, userLogin, userLogout,
    toasts, showToast,
    getTeam, getTeamName, getTournamentName,
    actions,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
