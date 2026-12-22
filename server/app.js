import express from 'express';
import cookieParser from 'cookie-parser';
import { query } from './db.js';
import {
  checkCredentials, clearSession, clearUserSession, getUserId, hashPassword, isAdmin,
  issueSession, issueUserSession, requireAdmin, verifyPassword,
} from './auth.js';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

/* ---------- helpers ---------- */
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const bad = (msg, status = 400) => Object.assign(new Error(msg), { status, expose: true });

const text = (v, field, max = 120) => {
  const s = String(v ?? '').trim();
  if (!s) throw bad(`${field} is required`);
  if (s.length > max) throw bad(`${field} is too long`);
  return s;
};
const int = (v, field, min, max) => {
  const n = Number(v);
  if (v === '' || v === null || v === undefined || !Number.isInteger(n) || n < min || n > max) {
    throw bad(`${field} must be a whole number between ${min} and ${max}`);
  }
  return n;
};
const oneOf = (v, field, list) => {
  if (!list.includes(v)) throw bad(`${field} must be one of: ${list.join(', ')}`);
  return v;
};
const dateStr = (v, field) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(v ?? ''))) throw bad(`${field} must be a valid date`);
  return String(v);
};
const timeStr = (v, field) => {
  if (!/^\d{2}:\d{2}$/.test(String(v ?? ''))) throw bad(`${field} must be a valid time`);
  return String(v);
};
const hexColor = (v) => {
  if (!/^#[0-9a-fA-F]{6}$/.test(String(v ?? ''))) throw bad('color must be a hex value like #00d2ff');
  return String(v);
};
const idParam = (req) => int(req.params.id, 'id', 1, 2147483647);
const optionalId = (v, field) => (v === '' || v === null || v === undefined ? null : int(v, field, 1, 2147483647));

const POSITIONS = ['Raider', 'Defender', 'All-Rounder'];
const T_STATUS = ['Upcoming', 'Ongoing', 'Completed'];
const M_STATUS = ['Scheduled', 'Live', 'Completed'];

/* ---------- read queries ---------- */
const Q = {
  teams: `SELECT id, name, city, coach, captain, year, color FROM teams ORDER BY id`,
  players: `SELECT id, name, age, "position", jersey, team_id AS "teamId",
                   raid_pts AS "raidPts", tackle_pts AS "tacklePts", matches
            FROM players ORDER BY id`,
  tournaments: `SELECT t.id, t.name, t.season, t.location,
                       to_char(t.start_date, 'YYYY-MM-DD') AS "startDate",
                       to_char(t.end_date, 'YYYY-MM-DD') AS "endDate",
                       t.status, t.winner_id AS "winnerId",
                       COALESCE((SELECT array_agg(tt.team_id ORDER BY tt.team_id)
                                 FROM tournament_teams tt WHERE tt.tournament_id = t.id), '{}') AS "teamIds"
                FROM tournaments t ORDER BY t.start_date DESC, t.id DESC`,
  matches: `SELECT id, tournament_id AS "tournamentId", team_a_id AS "teamAId", team_b_id AS "teamBId",
                   to_char(match_date, 'YYYY-MM-DD') AS "date", to_char(match_time, 'HH24:MI') AS "time",
                   venue, score_a AS "scoreA", score_b AS "scoreB", status
            FROM matches ORDER BY match_date, match_time, id`,
};

app.get('/api/data', wrap(async (_req, res) => {
  const [teams, players, tournaments, matches] = await Promise.all([
    query(Q.teams), query(Q.players), query(Q.tournaments), query(Q.matches),
  ]);
  res.set('Cache-Control', 'no-store');
  res.json({
    teams,
    players,
    tournaments: tournaments.map((t) => ({ ...t, teamIds: (t.teamIds || []).map(Number) })),
    matches,
  });
}));

/* ---------- auth ---------- */
app.post('/api/auth/login', wrap(async (req, res) => {
  const { username, password } = req.body || {};
  if (!checkCredentials(username, password)) throw bad('Invalid username or password', 401);
  issueSession(res);
  res.json({ isAdmin: true });
}));

app.post('/api/auth/logout', (_req, res) => {
  clearSession(res);
  res.json({ isAdmin: false });
});

app.get('/api/auth/me', (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({ isAdmin: isAdmin(req) });
});

/* ---------- public user accounts ---------- */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

app.post('/api/users/register', wrap(async (req, res) => {
  const b = req.body || {};
  const name = text(b.name, 'Full name', 80);
  const email = text(b.email, 'Email', 254).toLowerCase();
  if (!EMAIL_RE.test(email)) throw bad('Enter a valid email address');
  const password = String(b.password ?? '');
  if (password.length < 8) throw bad('Password must be at least 8 characters');
  if (password.length > 128) throw bad('Password is too long');
  const hash = await hashPassword(password);
  let rows;
  try {
    rows = await query(
      `INSERT INTO users (name, email, password_hash) VALUES ($1,$2,$3) RETURNING id, name, email`,
      [name, email, hash],
    );
  } catch (err) {
    if (err.code === '23505') throw bad('An account with this email already exists', 409);
    throw err;
  }
  issueUserSession(res, rows[0].id);
  res.status(201).json({ user: rows[0] });
}));

app.post('/api/users/login', wrap(async (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  const rows = await query(`SELECT id, name, email, password_hash FROM users WHERE email = $1`, [email]);
  const ok = rows.length ? await verifyPassword(password, rows[0].password_hash) : false;
  if (!ok) throw bad('Incorrect email or password', 401);
  issueUserSession(res, rows[0].id);
  res.json({ user: { id: rows[0].id, name: rows[0].name, email: rows[0].email } });
}));

app.post('/api/users/logout', (_req, res) => {
  clearUserSession(res);
  res.json({ user: null });
});

app.get('/api/users/me', wrap(async (req, res) => {
  res.set('Cache-Control', 'no-store');
  const id = getUserId(req);
  if (!id) return res.json({ user: null });
  const rows = await query(`SELECT id, name, email FROM users WHERE id = $1`, [id]);
  res.json({ user: rows[0] || null });
}));

/* ---------- teams ---------- */
app.post('/api/teams', requireAdmin, wrap(async (req, res) => {
  const b = req.body || {};
  const rows = await query(
    `INSERT INTO teams (name, city, coach, captain, year, color) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
    [text(b.name, 'Team name'), text(b.city, 'City'), text(b.coach, 'Coach'), text(b.captain, 'Captain'),
     int(b.year, 'Year', 1900, 2100), hexColor(b.color)],
  );
  res.status(201).json(rows[0]);
}));

app.delete('/api/teams/:id', requireAdmin, wrap(async (req, res) => {
  const rows = await query(`DELETE FROM teams WHERE id = $1 RETURNING id`, [idParam(req)]);
  if (!rows.length) throw bad('Team not found', 404);
  res.json({ ok: true });
}));

/* ---------- players ---------- */
app.post('/api/players', requireAdmin, wrap(async (req, res) => {
  const b = req.body || {};
  const rows = await query(
    `INSERT INTO players (name, age, "position", jersey, team_id, raid_pts, tackle_pts, matches)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
    [text(b.name, 'Player name'), int(b.age, 'Age', 10, 70), oneOf(b.position, 'Position', POSITIONS),
     int(b.jersey, 'Jersey', 0, 999), int(b.teamId, 'Team', 1, 2147483647),
     int(b.raidPts ?? 0, 'Raid points', 0, 100000), int(b.tacklePts ?? 0, 'Tackle points', 0, 100000),
     int(b.matches ?? 0, 'Matches', 0, 10000)],
  );
  res.status(201).json(rows[0]);
}));

app.delete('/api/players/:id', requireAdmin, wrap(async (req, res) => {
  const rows = await query(`DELETE FROM players WHERE id = $1 RETURNING id`, [idParam(req)]);
  if (!rows.length) throw bad('Player not found', 404);
  res.json({ ok: true });
}));

/* ---------- tournaments ---------- */
app.post('/api/tournaments', requireAdmin, wrap(async (req, res) => {
  const b = req.body || {};
  const teamIds = (Array.isArray(b.teamIds) ? b.teamIds : []).map((id) => int(id, 'Team', 1, 2147483647));
  const rows = await query(
    `WITH t AS (
       INSERT INTO tournaments (name, season, location, start_date, end_date, status)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING id
     ), tt AS (
       INSERT INTO tournament_teams (tournament_id, team_id)
       SELECT t.id, x FROM t, unnest($7::int[]) AS x
       RETURNING 1
     )
     SELECT id FROM t`,
    [text(b.name, 'Tournament name'), text(b.season, 'Season', 40), text(b.location, 'Location'),
     dateStr(b.startDate, 'Start date'), dateStr(b.endDate, 'End date'),
     oneOf(b.status, 'Status', T_STATUS), [...new Set(teamIds)]],
  );
  res.status(201).json(rows[0]);
}));

app.patch('/api/tournaments/:id', requireAdmin, wrap(async (req, res) => {
  const id = idParam(req);
  const b = req.body || {};
  const status = oneOf(b.status, 'Status', T_STATUS);
  const winnerId = optionalId(b.winnerId, 'Winner');
  if (winnerId !== null) {
    const member = await query(
      `SELECT 1 FROM tournament_teams WHERE tournament_id = $1 AND team_id = $2`, [id, winnerId]);
    if (!member.length) throw bad('Winner must be a team in this tournament');
  }
  const rows = await query(
    `UPDATE tournaments SET status = $1, winner_id = $2 WHERE id = $3 RETURNING id`, [status, winnerId, id]);
  if (!rows.length) throw bad('Tournament not found', 404);
  res.json({ ok: true });
}));

app.delete('/api/tournaments/:id', requireAdmin, wrap(async (req, res) => {
  const rows = await query(`DELETE FROM tournaments WHERE id = $1 RETURNING id`, [idParam(req)]);
  if (!rows.length) throw bad('Tournament not found', 404);
  res.json({ ok: true });
}));

/* ---------- matches ---------- */
app.post('/api/matches', requireAdmin, wrap(async (req, res) => {
  const b = req.body || {};
  const teamAId = int(b.teamAId, 'Team A', 1, 2147483647);
  const teamBId = int(b.teamBId, 'Team B', 1, 2147483647);
  if (teamAId === teamBId) throw bad('Team A and Team B must be different');
  const rows = await query(
    `INSERT INTO matches (tournament_id, team_a_id, team_b_id, match_date, match_time, venue)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
    [optionalId(b.tournamentId, 'Tournament'), teamAId, teamBId,
     dateStr(b.date, 'Date'), timeStr(b.time, 'Time'), text(b.venue, 'Venue', 160)],
  );
  res.status(201).json(rows[0]);
}));

app.patch('/api/matches/:id', requireAdmin, wrap(async (req, res) => {
  const b = req.body || {};
  const rows = await query(
    `UPDATE matches SET score_a = $1, score_b = $2, status = $3 WHERE id = $4 RETURNING id`,
    [int(b.scoreA, 'Score A', 0, 1000), int(b.scoreB, 'Score B', 0, 1000),
     oneOf(b.status, 'Status', M_STATUS), idParam(req)],
  );
  if (!rows.length) throw bad('Match not found', 404);
  res.json({ ok: true });
}));

app.delete('/api/matches/:id', requireAdmin, wrap(async (req, res) => {
  const rows = await query(`DELETE FROM matches WHERE id = $1 RETURNING id`, [idParam(req)]);
  if (!rows.length) throw bad('Match not found', 404);
  res.json({ ok: true });
}));

/* ---------- database error hints ---------- */
function describeDbError(err) {
  const msg = String(err?.message || '');
  if (err?.code === '28P01' || err?.code === '28000') return 'Database login failed. Check the user and password in DATABASE_URL.';
  if (err?.code === '3D000') return 'The database named in DATABASE_URL does not exist.';
  if (/fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT|connection string/i.test(msg)) {
    return 'Cannot reach the database. Check that DATABASE_URL is the full connection string from Neon.';
  }
  return null;
}

/* ---------- health check ---------- */
app.get('/api/health', wrap(async (_req, res) => {
  const env = {
    DATABASE_URL: Boolean(process.env.DATABASE_URL),
    ADMIN_USERNAME: Boolean(process.env.ADMIN_USERNAME),
    ADMIN_PASSWORD: Boolean(process.env.ADMIN_PASSWORD),
    JWT_SECRET: Boolean(process.env.JWT_SECRET),
  };
  let database = 'DATABASE_URL is not set';
  if (env.DATABASE_URL) {
    try {
      await query('SELECT 1 FROM teams LIMIT 1');
      database = 'ok';
    } catch (err) {
      database = describeDbError(err) || 'Database query failed. Check the Vercel function logs.';
    }
  }
  res.set('Cache-Control', 'no-store');
  res.json({ ok: database === 'ok' && Object.values(env).every(Boolean), env, database });
}));

/* ---------- fallthrough + errors ---------- */
app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err.expose) return res.status(err.status || 400).json({ error: err.message });
  if (err.code === '23505') return res.status(409).json({ error: 'That record already exists' });
  if (err.code === '23503') return res.status(400).json({ error: 'A referenced team or tournament does not exist' });
  if (err.code === '23514') return res.status(400).json({ error: 'Those values break a database rule (check dates and numbers)' });
  if (typeof err.code === 'string' && err.code.startsWith('22')) return res.status(400).json({ error: 'One of the values is invalid' });
  console.error(err);
  const hint = describeDbError(err);
  if (hint) return res.status(503).json({ error: hint });
  res.status(500).json({ error: 'Server error. Check the database connection and server logs.' });
});

export default app;
