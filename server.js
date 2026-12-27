"use strict";
/**
 * SYNC Vote — standalone self-hosted copy.
 * Plain Node.js (node:http only, no dependencies).
 * API mirrors the Muse Space actions: POST /api/<actionname> with a JSON body.
 * Data persists in ./data/db.json (atomic write-through on every change).
 */
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const PUBLIC_DIR = path.join(ROOT, "public");
const catalog = require("./catalog.json");

const AREAS = catalog.areas;
const AREA_IDS = AREAS.map((a) => a.id);
const CARDS = catalog.cards;
const CARD_MAP = new Map(CARDS.map((c) => [c.id, c]));
const GATE_SKIPS = catalog.gateSkips || {};
const SUGGESTED_CARD_BASE = catalog.suggestedCardBase || 100000;
const NOTE_REASONS = ["too-big", "too-small", "wrong-priority", "unclear", "other"];
// Live gateway state captured from the Space at extraction time
// (Direction, Audiences and Program ideas open; the rest locked).
const DEFAULT_OPEN_AREAS = ["direction", "audiences", "program"];

// ── Storage ────────────────────────────────────────────────────────
function emptyDb() {
  return {
    credentials: [], // issued respondent credential ids
    respondents: {}, // key -> { name, email, organiser, createdAt, updatedAt }
    votes: {}, // key -> { [cardId]: vote }
    suggestedCards: [], // { id, respondentKey, proposerName, area, question, line, createdAt }
    openAreas: null, // null = use DEFAULT_OPEN_AREAS
    nextSuggestedId: 1,
  };
}
function loadDb() {
  try {
    const raw = fs.readFileSync(DB_FILE, "utf8");
    return Object.assign(emptyDb(), JSON.parse(raw));
  } catch {
    return emptyDb();
  }
}
let db = loadDb();
function saveDb() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = DB_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(db, null, 1));
  fs.renameSync(tmp, DB_FILE);
}
function getOpenAreas() {
  const raw = Array.isArray(db.openAreas) ? db.openAreas : DEFAULT_OPEN_AREAS;
  return new Set(raw.filter((id) => AREA_IDS.includes(id)));
}

// ── Card resolution (catalog + suggested) ──────────────────────────
function suggestedCardDef(row) {
  const text = { en: row.question, ar: row.question };
  return {
    id: SUGGESTED_CARD_BASE + row.id,
    area: row.area,
    item: `suggested-${row.area}`,
    form: "gate",
    q: text,
    note: row.line ? { en: row.line, ar: row.line } : undefined,
    suggestedBy: row.proposerName,
  };
}
function allCards() {
  return [...CARDS, ...db.suggestedCards.map(suggestedCardDef)].sort((a, b) => a.id - b.id);
}
function resolveCard(cardId) {
  const card = CARD_MAP.get(cardId);
  if (card) return card;
  if (cardId > SUGGESTED_CARD_BASE) {
    const row = db.suggestedCards.find((r) => r.id === cardId - SUGGESTED_CARD_BASE);
    if (row) return suggestedCardDef(row);
  }
  throw new Error(`Unknown card ${cardId}`);
}
function cardOptions(card) {
  if (card.form === "gate") {
    const g = catalog.gateOptions;
    return [g.must, g.nice, card.notPossible ? g.notPossible : g.notNeeded];
  }
  return card.options || [];
}

// ── Respondents ────────────────────────────────────────────────────
function resolveRespondentKey(clientId) {
  if (typeof clientId !== "string" || clientId.length < 8 || clientId.length > 80) {
    throw new Error("Unknown respondent credential");
  }
  const key = `d:${clientId}`;
  if (db.credentials.includes(clientId)) return key;
  // Adopt a pre-existing id only if it already owns a profile or votes.
  if (db.respondents[key] || (db.votes[key] && Object.keys(db.votes[key]).length > 0)) {
    db.credentials.push(clientId);
    saveDb();
    return key;
  }
  throw new Error("Unknown respondent credential");
}
function isOrganiser(key) {
  return !!(db.respondents[key] && db.respondents[key].organiser);
}
function ballotOf(key) {
  return db.votes[key] || {};
}
function voteList(key) {
  return Object.values(ballotOf(key)).sort((a, b) => a.cardId - b.cardId);
}

// ── Actions ────────────────────────────────────────────────────────
const Actions = {
  issuerespondentcredential() {
    const credential = crypto.randomUUID();
    db.credentials.push(credential);
    saveDb();
    return { respondentId: credential };
  },

  registerprofile(args) {
    const key = resolveRespondentKey(args.respondentId);
    const name = String(args.name || "").trim();
    const email = String(args.email || "").trim();
    if (!name || name.length > 120) throw new Error("A name is required");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) throw new Error("A valid email is required");
    const now = new Date().toISOString();
    // The first registered respondent becomes the organiser (the standalone
    // has no platform viewer identity; see GAPS.md).
    const anyOrganiser = Object.values(db.respondents).some((r) => r.organiser);
    const existing = db.respondents[key];
    db.respondents[key] = {
      name,
      email,
      organiser: existing ? !!existing.organiser : !anyOrganiser,
      createdAt: existing ? existing.createdAt : now,
      updatedAt: now,
    };
    saveDb();
    return { ok: true };
  },

  getmyprofile(args) {
    const key = resolveRespondentKey(args.respondentId);
    const row = db.respondents[key];
    return {
      profile: row ? { name: row.name, email: row.email } : null,
      isOwner: isOrganiser(key),
    };
  },

  getmyballot(args) {
    const key = resolveRespondentKey(args.respondentId);
    return { votes: voteList(key) };
  },

  getgateway() {
    const open = getOpenAreas();
    return { openAreas: AREA_IDS.filter((id) => open.has(id)), totalSections: AREAS.length };
  },

  setsectionopen(args) {
    const key = resolveRespondentKey(args.respondentId);
    if (!isOrganiser(key)) throw new Error("Only the organiser can open or lock a section.");
    if (!AREA_IDS.includes(args.area)) throw new Error("Unknown section");
    const open = getOpenAreas();
    if (args.open) open.add(args.area);
    else open.delete(args.area);
    db.openAreas = AREA_IDS.filter((id) => open.has(id));
    saveDb();
    return { openAreas: db.openAreas, totalSections: AREAS.length };
  },

  getsuggestedcards() {
    return {
      cards: db.suggestedCards
        .map((r) => ({ id: r.id, area: r.area, question: r.question, line: r.line, proposerName: r.proposerName }))
        .sort((a, b) => a.id - b.id),
    };
  },

  suggestcard(args) {
    const key = resolveRespondentKey(args.respondentId);
    const profile = db.respondents[key];
    if (!profile) throw new Error("Register your name before suggesting a card.");
    if (!AREA_IDS.includes(args.area)) throw new Error("Choose a section first.");
    const question = String(args.question || "").trim();
    const line = String(args.line || "").trim();
    if (!question || question.length > 200) throw new Error("Write the card first.");
    if (line.length > 200) throw new Error("The short line is too long");
    const row = {
      id: db.nextSuggestedId++,
      respondentKey: key,
      proposerName: profile.name,
      area: args.area,
      question,
      line: line || null,
      createdAt: new Date().toISOString(),
    };
    db.suggestedCards.push(row);
    saveDb();
    return { ok: true, cardId: SUGGESTED_CARD_BASE + row.id };
  },

  castvote(args) {
    const card = resolveCard(args.cardId);
    if (!getOpenAreas().has(card.area)) throw new Error("This section is not open yet.");
    const kind = args.kind;
    const optForms = ["gate", "preference", "target", "threshold", "expectation"];
    if (kind === "option") {
      if (!optForms.includes(card.form)) throw new Error(`Card ${args.cardId} does not take an option answer`);
      if (args.optionIndex === null || args.optionIndex === undefined) throw new Error("An option answer needs an option index");
      if (args.optionIndex < 0 || args.optionIndex > 2) throw new Error("Option out of range");
    }
    if (kind === "multi") {
      if (card.form !== "multi") throw new Error(`Card ${args.cardId} is not a multiple-choice card`);
      const sel = args.selections || [];
      if (new Set(sel).size !== sel.length) throw new Error("Selections must be distinct");
      const n = (card.options || []).length;
      if (sel.some((i) => i < 0 || i >= n)) throw new Error("Selection out of range");
    }
    if (kind === "ranking") {
      if (card.form !== "ranking") throw new Error(`Card ${args.cardId} is not a ranking card`);
      const r = args.ranking || [];
      if (r.length > 3) throw new Error("A ranking orders at most three items");
      if (new Set(r).size !== r.length) throw new Error("Ranking items must be distinct");
      const n = (card.options || []).length;
      if (r.some((i) => i < 0 || i >= n)) throw new Error("Ranking item out of range");
    }
    if (kind === "matrix") {
      if (card.form !== "matrix") throw new Error(`Card ${args.cardId} is not a matrix card`);
      const picks = args.matrix || [];
      if (picks.length !== (card.matrixRows || []).length) throw new Error("A matrix answer needs one entry per row");
      const cols = (card.matrixCols || []).length;
      if (picks.some((p) => p !== null && (p < 0 || p >= cols))) throw new Error("Matrix price out of range");
    }
    if (kind === "number") {
      if (card.form !== "number") throw new Error(`Card ${args.cardId} is not a number card`);
      if (args.numberValue === null || args.numberValue === undefined) throw new Error("A number answer needs a value");
      if (!(args.numberValue > 0) || args.numberValue > 1000000) throw new Error("Number out of range");
    }
    if (kind === "text") {
      if (card.form !== "open" && card.form !== "commitment") throw new Error(`Card ${args.cardId} is not a text card`);
      if (!args.textValue || !String(args.textValue).trim()) throw new Error("A text answer cannot be empty");
    }
    if (kind === "noview" && ["open", "commitment", "number", "matrix"].includes(card.form)) {
      throw new Error(`Card ${args.cardId} has no No view state`);
    }
    if (!["option", "noview", "ranking", "number", "text", "multi", "matrix"].includes(kind)) {
      throw new Error("Unknown vote kind");
    }
    const key = resolveRespondentKey(args.respondentId);
    const ballot = ballotOf(key);
    const prev = ballot[args.cardId] || {};
    const clearedMulti = kind === "multi" && (args.selections || []).length === 0;
    const clearedRanking = kind === "ranking" && (args.ranking || []).length === 0;
    const clearedMatrix = kind === "matrix" && (args.matrix || []).every((p) => p === null);
    const cleared = clearedMulti || clearedRanking || clearedMatrix;
    ballot[args.cardId] = {
      cardId: args.cardId,
      kind: cleared ? "none" : kind,
      optionIndex: kind === "option" ? args.optionIndex : null,
      ranking: kind === "ranking" && !clearedRanking ? args.ranking : null,
      selections: kind === "multi" && !clearedMulti ? [...(args.selections || [])].sort((a, b) => a - b) : null,
      matrix: kind === "matrix" && !clearedMatrix ? args.matrix : null,
      numberValue: kind === "number" ? args.numberValue : null,
      textValue: kind === "text" ? String(args.textValue).trim().slice(0, 2000) : null,
      noteReason: prev.noteReason ?? null,
      noteTitle: prev.noteTitle ?? null,
      noteText: prev.noteText ?? null,
    };
    db.votes[key] = ballot;
    saveDb();
    return { ok: true };
  },

  setnote(args) {
    const card = resolveCard(args.cardId);
    if (!getOpenAreas().has(card.area)) throw new Error("This section is not open yet.");
    const title = String(args.title || "").trim();
    if (title && title.split(/\s+/).length > 6) throw new Error("A note title is at most six words");
    if (title.length > 80) throw new Error("Note title too long");
    const text = String(args.text || "").trim().slice(0, 200);
    const reason = args.reason ?? null;
    if (reason !== null && !NOTE_REASONS.includes(reason)) throw new Error("Unknown note reason");
    const key = resolveRespondentKey(args.respondentId);
    const ballot = ballotOf(key);
    const prev = ballot[args.cardId] || {
      cardId: args.cardId, kind: "none", optionIndex: null, ranking: null,
      selections: null, matrix: null, numberValue: null, textValue: null,
    };
    ballot[args.cardId] = { ...prev, noteReason: reason, noteTitle: title || null, noteText: text || null };
    db.votes[key] = ballot;
    saveDb();
    return { ok: true };
  },

  getowneroverview(args) {
    const key = resolveRespondentKey(args.respondentId);
    if (!isOrganiser(key)) throw new Error("Only the organiser can see individual votes.");
    const knownIds = new Set(allCards().map((c) => c.id));
    const respondents = Object.entries(db.respondents)
      .map(([rkey, p]) => {
        const votes = voteList(rkey);
        return {
          respondentKey: rkey,
          name: p.name,
          email: p.email,
          answered: votes.filter((v) => v.kind !== "none" && knownIds.has(v.cardId)).length,
          votes,
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));
    return { respondents };
  },

  getresults() {
    const open = getOpenAreas();
    const cards = allCards();
    const defById = new Map(cards.map((c) => [c.id, c]));
    const voters = new Set();
    const perCard = new Map();
    for (const [key, ballot] of Object.entries(db.votes)) {
      for (const row of Object.values(ballot)) {
        const card = defById.get(row.cardId);
        if (!card || !open.has(card.area)) continue;
        if (!perCard.has(row.cardId)) perCard.set(row.cardId, []);
        perCard.get(row.cardId).push(row);
        if (row.kind !== "none") voters.add(key);
      }
    }
    const matchesForm = (card, kind) => {
      if (card.form === "ranking") return kind === "ranking";
      if (card.form === "number") return kind === "number";
      if (card.form === "open" || card.form === "commitment") return kind === "text";
      if (card.form === "multi") return kind === "multi" || kind === "noview";
      if (card.form === "matrix") return kind === "matrix";
      return kind === "option" || kind === "noview";
    };
    const out = cards.map((card) => {
      const mine = (perCard.get(card.id) || []).filter((r) => matchesForm(card, r.kind));
      const counts = card.form === "multi" ? cardOptions(card).map(() => 0) : [0, 0, 0];
      let noView = 0, total = 0, rankCounts = null, matrixCounts = null;
      const nums = [], texts = [];
      for (const row of mine) {
        if (row.kind === "multi") {
          total += 1;
          for (const idx of row.selections || []) if (counts[idx] !== undefined) counts[idx] += 1;
        } else if (row.kind === "option" && row.optionIndex !== null) {
          if (counts[row.optionIndex] !== undefined) { counts[row.optionIndex] += 1; total += 1; }
        } else if (row.kind === "noview") {
          noView += 1;
        } else if (row.kind === "ranking") {
          total += 1;
          if (!rankCounts) rankCounts = cardOptions(card).map(() => [0, 0, 0]);
          (row.ranking || []).forEach((item, pos) => {
            if (rankCounts[item] && rankCounts[item][pos] !== undefined) rankCounts[item][pos] += 1;
          });
        } else if (row.kind === "matrix") {
          total += 1;
          if (!matrixCounts) matrixCounts = (card.matrixRows || []).map(() => Array((card.matrixCols || []).length).fill(0));
          (row.matrix || []).forEach((col, ri) => {
            if (col === null || col === undefined) return;
            if (matrixCounts[ri] && matrixCounts[ri][col] !== undefined) matrixCounts[ri][col] += 1;
          });
        } else if (row.kind === "number" && row.numberValue !== null) {
          nums.push(row.numberValue); total += 1;
        } else if (row.kind === "text" && row.textValue) {
          texts.push(row.textValue); total += 1;
        }
      }
      return {
        cardId: card.id, total, noView, counts, rankCounts, matrixCounts,
        numbers: nums.length ? { count: nums.length, average: Math.round(nums.reduce((a, b) => a + b, 0) / nums.length), min: Math.min(...nums), max: Math.max(...nums) } : null,
        texts: texts.slice(0, 200),
      };
    });
    return { voterCount: voters.size, cards: out };
  },
};

// The catalogue itself is served so the client renders exactly the
// extracted content (plus any stakeholder-suggested cards).
Actions.getcatalog = function () {
  return {
    areas: catalog.areas,
    items: catalog.items,
    cards: catalog.cards,
    formLabels: catalog.formLabels,
    gateOptions: catalog.gateOptions,
    gateSkips: catalog.gateSkips,
    suggestedCardBase: SUGGESTED_CARD_BASE,
  };
};

// ── HTTP server ────────────────────────────────────────────────────
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".webp": "image/webp" };

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (req.method === "POST" && url.pathname.startsWith("/api/")) {
    const name = url.pathname.slice(5).toLowerCase();
    const action = Actions[name];
    let body = "";
    req.on("data", (c) => { body += c; if (body.length > 1_000_000) req.destroy(); });
    req.on("end", () => {
      const send = (code, obj) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(obj)); };
      if (!action) return send(404, { ok: false, error: `Unknown action ${name}` });
      let args = {};
      try { args = body ? JSON.parse(body) : {}; } catch { return send(400, { ok: false, error: "Invalid JSON" }); }
      try {
        send(200, { ok: true, data: action(args) });
      } catch (e) {
        send(400, { ok: false, error: e.message || "Error" });
      }
    });
    return;
  }
  // Static files (SPA fallback to index.html)
  let file = url.pathname === "/" ? "/index.html" : url.pathname;
  file = path.normalize(file).replace(/^(\.\.[/\\])+/, "");
  const full = path.join(PUBLIC_DIR, file);
  fs.readFile(full, (err, data) => {
    if (err) {
      fs.readFile(path.join(PUBLIC_DIR, "index.html"), (e2, idx) => {
        if (e2) { res.writeHead(404); res.end("Not found"); return; }
        res.writeHead(200, { "Content-Type": MIME[".html"] });
        res.end(idx);
      });
      return;
    }
    res.writeHead(200, { "Content-Type": MIME[path.extname(full)] || "application/octet-stream" });
    res.end(data);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`SYNC Vote standalone listening on port ${PORT}`));
