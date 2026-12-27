CREATE TABLE respondents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  respondent_key TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX respondents_respondent_key ON respondents (respondent_key);
