-- New Year 2027 Wish Site (ny.priyanshugupta.com)
-- Compact WITHOUT ROWID schema: supports 100,000+ wishes cleanly on Cloudflare D1 free tier, no auto-delete.

CREATE TABLE IF NOT EXISTS wishes (
  slug TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL CHECK (length(name) <= 30),
  sender TEXT NOT NULL DEFAULT '' CHECK (length(sender) <= 30),
  message TEXT NOT NULL CHECK (length(message) <= 300),
  theme TEXT NOT NULL,
  open_now INTEGER NOT NULL DEFAULT 1 CHECK (open_now IN (0, 1)),
  created_at INTEGER NOT NULL,
  reports INTEGER NOT NULL DEFAULT 0,
  hidden INTEGER NOT NULL DEFAULT 0
) WITHOUT ROWID;

CREATE INDEX IF NOT EXISTS idx_wishes_reported
  ON wishes (reports, hidden)
  WHERE reports > 0;
