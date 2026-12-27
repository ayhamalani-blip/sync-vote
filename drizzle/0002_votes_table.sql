DROP TABLE entry_details;
--> statement-breakpoint
DROP TABLE entries;
--> statement-breakpoint
CREATE TABLE votes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  respondent_key TEXT NOT NULL,
  card_id INTEGER NOT NULL,
  kind TEXT NOT NULL DEFAULT 'none',
  option_index INTEGER,
  ranking TEXT,
  number_value REAL,
  text_value TEXT,
  note_reason TEXT,
  note_text TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX votes_respondent_card ON votes (respondent_key, card_id);
