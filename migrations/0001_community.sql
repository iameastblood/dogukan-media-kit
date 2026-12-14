CREATE TABLE IF NOT EXISTS poll_options (
  id TEXT PRIMARY KEY,
  pillar INTEGER NOT NULL,
  emoji TEXT NOT NULL,
  sort_order INTEGER NOT NULL,
  base_votes INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS poll_votes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  option_id TEXT NOT NULL,
  voter_hash TEXT NOT NULL,
  lang TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(option_id, voter_hash)
);

CREATE INDEX IF NOT EXISTS idx_poll_votes_option ON poll_votes(option_id);
CREATE INDEX IF NOT EXISTS idx_poll_votes_voter ON poll_votes(voter_hash);
CREATE INDEX IF NOT EXISTS idx_poll_votes_lang ON poll_votes(lang);

CREATE TABLE IF NOT EXISTS topic_suggestions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  lang TEXT NOT NULL,
  author_name TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open',
  upvotes INTEGER NOT NULL DEFAULT 1,
  author_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_suggestions_upvotes ON topic_suggestions(upvotes DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_suggestions_lang ON topic_suggestions(lang);

CREATE TABLE IF NOT EXISTS suggestion_upvotes (
  suggestion_id INTEGER NOT NULL,
  voter_hash TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY(suggestion_id, voter_hash)
);

INSERT OR IGNORE INTO poll_options (id, pillar, emoji, sort_order, base_votes) VALUES
  ('finance_money', 1, '💰', 1, 0),
  ('business_economy', 1, '🏛️', 2, 0),
  ('survival_stories', 2, '🏔️', 3, 0),
  ('natural_disasters', 2, '🌪️', 4, 0),
  ('psychology', 3, '🧠', 5, 0),
  ('human_body', 3, '🫀', 6, 0),
  ('medicine_longevity', 4, '🧬', 7, 0),
  ('micro_world', 4, '🦠', 8, 0),
  ('history_moments', 5, '⏳', 9, 0),
  ('ancient_mysteries', 5, '🏺', 10, 0),
  ('space', 6, '🌌', 11, 0),
  ('animals_nature', 6, '🦁', 12, 0),
  ('ai_systems', 7, '🤖', 13, 0),
  ('mega_engineering', 7, '🏗️', 14, 0);
