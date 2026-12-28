// Drizzle schema for SYNC Vote.
//
// One vote row per (respondent, card): the respondent's current answer to
// that card. `kind` says what shape the answer takes; only the fields for
// that shape are set. A row with kind "none" exists only to carry a note.
// One respondent row per respondent key: the name and email the stakeholder
// gave on the single onboarding screen, linking their ballot to a person.

import { integer, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const votes = sqliteTable(
  "votes",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    respondentKey: text("respondent_key").notNull(),
    cardId: integer("card_id").notNull(),
    kind: text("kind", {
      enum: ["option", "noview", "ranking", "number", "text", "none", "multi", "matrix"],
    })
      .notNull()
      .default("none"),
    optionIndex: integer("option_index"),
    ranking: text("ranking"),
    selections: text("selections"),
    matrix: text("matrix"),
    numberValue: real("number_value"),
    textValue: text("text_value"),
    noteReason: text("note_reason", {
      enum: ["too-big", "too-small", "wrong-priority", "unclear", "other"],
    }),
    noteTitle: text("note_title"),
    noteText: text("note_text"),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [uniqueIndex("votes_respondent_card").on(table.respondentKey, table.cardId)],
);

// Server-issued respondent credentials: when the runtime provides no
// verified viewer, a stakeholder's ballot is keyed by an unguessable
// credential the server itself issued (one row per issued credential).
// Caller-invented ids are never accepted; ids from before this table
// existed are adopted only when they already own a profile or votes.
export const respondentCredentials = sqliteTable(
  "respondent_credentials",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    credential: text("credential").notNull(),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [uniqueIndex("respondent_credentials_credential").on(table.credential)],
);

// Section gateway state: key/value rows in app_state. The current row
// ("open_areas") holds a JSON list of the area ids the organiser has
// open; each section is independently open or locked, in any order, and
// can be locked again. The earlier sequential gateway's row
// ("open_sections", a count of open sections) is still read as the
// starting set when no "open_areas" row exists yet. With neither row,
// the launch state applies: Direction and Audiences open, the rest
// locked.
export const appState = sqliteTable("app_state", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

// Stakeholder-suggested cards: a card any stakeholder created through
// the "Suggest a card" flow. It goes live immediately — no approval
// step — in the section (area) its proposer chose, and carries the
// proposer's name (snapshotted from their profile at creation). Its
// app-wide card id is SUGGESTED_CARD_BASE + id (see catalog.ts); votes
// on it are ordinary rows in `votes` under that id. The proposer also
// picks the card's form: "gate" (the standard Must have / Nice to have
// / Not needed scale, the default), "multi" (multiple choice) or
// "ranking"; for the latter two, `options` holds the proposer's own
// option texts as a JSON array of strings (null for gate cards).
export const suggestedCards = sqliteTable("suggested_cards", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  respondentKey: text("respondent_key").notNull(),
  proposerName: text("proposer_name").notNull(),
  area: text("area").notNull(),
  question: text("question").notNull(),
  line: text("line"),
  form: text("form").notNull().default("gate"),
  options: text("options"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const respondents = sqliteTable(
  "respondents",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    respondentKey: text("respondent_key").notNull(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [uniqueIndex("respondents_respondent_key").on(table.respondentKey)],
);
