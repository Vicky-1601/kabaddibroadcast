// Source of truth for the tables. Keep in sync with db/schema.sql (the same SQL, for the Neon SQL Editor).
export const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS teams (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  city TEXT NOT NULL,
  coach TEXT NOT NULL,
  captain TEXT NOT NULL,
  year INTEGER NOT NULL,
  color TEXT NOT NULL DEFAULT '#00d2ff',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
)`,
  `CREATE TABLE IF NOT EXISTS players (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  age INTEGER NOT NULL CHECK (age BETWEEN 10 AND 70),
  "position" TEXT NOT NULL CHECK ("position" IN ('Raider', 'Defender', 'All-Rounder')),
  jersey INTEGER NOT NULL CHECK (jersey BETWEEN 0 AND 999),
  team_id INTEGER REFERENCES teams(id) ON DELETE SET NULL,
  raid_pts INTEGER NOT NULL DEFAULT 0 CHECK (raid_pts >= 0),
  tackle_pts INTEGER NOT NULL DEFAULT 0 CHECK (tackle_pts >= 0),
  matches INTEGER NOT NULL DEFAULT 0 CHECK (matches >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
)`,
  `CREATE TABLE IF NOT EXISTS tournaments (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  season TEXT NOT NULL,
  location TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'Upcoming' CHECK (status IN ('Upcoming', 'Ongoing', 'Completed')),
  winner_id INTEGER REFERENCES teams(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (end_date >= start_date)
)`,
  `CREATE TABLE IF NOT EXISTS tournament_teams (
  tournament_id INTEGER NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  PRIMARY KEY (tournament_id, team_id)
)`,
  `CREATE TABLE IF NOT EXISTS matches (
  id SERIAL PRIMARY KEY,
  tournament_id INTEGER REFERENCES tournaments(id) ON DELETE SET NULL,
  team_a_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  team_b_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  match_date DATE NOT NULL,
  match_time TIME NOT NULL,
  venue TEXT NOT NULL,
  score_a INTEGER NOT NULL DEFAULT 0 CHECK (score_a >= 0),
  score_b INTEGER NOT NULL DEFAULT 0 CHECK (score_b >= 0),
  status TEXT NOT NULL DEFAULT 'Scheduled' CHECK (status IN ('Scheduled', 'Live', 'Completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (team_a_id <> team_b_id)
)`,
  `CREATE INDEX IF NOT EXISTS idx_matches_status ON matches (status)`,
  `CREATE INDEX IF NOT EXISTS idx_matches_date ON matches (match_date, match_time)`,
  `CREATE INDEX IF NOT EXISTS idx_players_team ON players (team_id)`,
  `CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
)`,
];
