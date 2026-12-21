-- Counters keyed by name: page views ("view:/blog/"), site visits ("visits"),
-- unique visitors ("visitors"), pets ("pets:dog"), achievement unlocks ("ach:<id>").
CREATE TABLE IF NOT EXISTS counters (
  key TEXT PRIMARY KEY,
  value INTEGER NOT NULL DEFAULT 0
);

-- One row per hashed (ip, path, day) so a refresh does not count twice.
CREATE TABLE IF NOT EXISTS view_dedupe (
  key TEXT PRIMARY KEY,
  day TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS view_dedupe_day ON view_dedupe (day);

-- Anonymous visitor ids generated in the browser. Only used as the
-- denominator for "found by N% of visitors" and to dedupe unlocks.
CREATE TABLE IF NOT EXISTS visitors (
  id TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS achievement_unlocks (
  visitor TEXT NOT NULL,
  achievement TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (visitor, achievement)
);

CREATE TABLE IF NOT EXISTS presence (
  visitor TEXT PRIMARY KEY,
  last_seen INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS presence_last_seen ON presence (last_seen);

-- Fixed-window rate limits keyed by "<bucket>:<ip hash>".
CREATE TABLE IF NOT EXISTS rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  reset_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS typing_scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nonce TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  mode INTEGER NOT NULL,
  wpm REAL NOT NULL,
  accuracy REAL NOT NULL,
  ip_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS typing_scores_board ON typing_scores (mode, wpm DESC);

CREATE TABLE IF NOT EXISTS guestbook (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  message TEXT NOT NULL,
  website TEXT,
  ip_hash TEXT NOT NULL,
  hidden INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS guestbook_feed ON guestbook (hidden, id DESC);

-- Shared 64x64 pixel canvas. seq increases with every placement so clients
-- can poll for "everything after seq N" instead of reloading the board.
CREATE TABLE IF NOT EXISTS pixels (
  x INTEGER NOT NULL,
  y INTEGER NOT NULL,
  color INTEGER NOT NULL,
  seq INTEGER NOT NULL,
  ip_hash TEXT NOT NULL,
  placed_at INTEGER NOT NULL,
  PRIMARY KEY (x, y)
);
CREATE INDEX IF NOT EXISTS pixels_seq ON pixels (seq);
