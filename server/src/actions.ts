// Actions for SYNC Vote: a stakeholder's own ballot, per-card notes, and the
// aggregate results across all respondents.
//
// The card catalog itself is static approved content (server/src/catalog.ts);
// only answers live in the database, one row per (respondent, card).
// Stakeholders can also suggest their own cards (suggestCard): those live
// in the database too, go live immediately in the section the proposer
// chose, and from then on behave exactly like catalog cards.
// Respondent identity: the verified viewer when the runtime provides one,
// otherwise a server-issued, unguessable per-device credential (see
// issueRespondentCredential / resolveRespondentKey).

import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { eq } from "drizzle-orm";
import * as schema from "./schema";
import { CARD_MAP, CARDS, AREAS, SUGGESTED_CARD_BASE, cardOptions, suggestedCardDef, type CardDef } from "./catalog";
import { ASSISTANT_KNOWLEDGE } from "./assistant-knowledge";

const NOTE_REASONS = ["too-big", "too-small", "wrong-priority", "unclear", "other"] as const;

const voteShape = z.object({
  cardId: z.number(),
  kind: z.enum(["option", "noview", "ranking", "number", "text", "none", "multi", "matrix"]),
  optionIndex: z.number().nullable(),
  ranking: z.array(z.number()).nullable(),
  selections: z.array(z.number()).nullable(),
  matrix: z.array(z.number().nullable()).nullable(),
  numberValue: z.number().nullable(),
  textValue: z.string().nullable(),
  noteReason: z.enum(NOTE_REASONS).nullable(),
  noteTitle: z.string().nullable(),
  noteText: z.string().nullable(),
});

type VoteRow = typeof schema.votes.$inferSelect;

function parseIndexList(raw: string | null): number[] | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.filter((n): n is number => typeof n === "number");
  } catch {
    return null;
  }
  return null;
}

function parseMatrixList(raw: string | null): (number | null)[] | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.map((n) => (typeof n === "number" ? n : null));
  } catch {
    return null;
  }
  return null;
}

function toVote(row: VoteRow): z.infer<typeof voteShape> {
  return {
    cardId: row.cardId,
    kind: row.kind,
    optionIndex: row.optionIndex,
    ranking: parseIndexList(row.ranking),
    selections: parseIndexList(row.selections),
    matrix: parseMatrixList(row.matrix),
    numberValue: row.numberValue,
    textValue: row.textValue,
    noteReason: row.noteReason,
    noteTitle: row.noteTitle,
    noteText: row.noteText,
  };
}

function respondentKey(ctx: Ctx, clientId: string): string {
  const v = ctx.viewer;
  if (v) {
    if (v.source === "local") return `u:${v.userId}`;
    if (v.source === "peer") return `u:${v.museId}`;
    return `u:${v.tokenId}`;
  }
  return `d:${clientId}`;
}

// Resolves the respondent key for a request. A verified viewer keys the
// ballot directly. Without one, the caller-supplied id is accepted ONLY as
// a server-issued credential: it must exist in respondent_credentials
// (issued by issueRespondentCredential). A pre-existing device id from
// before server issuance is adopted into the table on first use, but only
// when it already owns a profile or votes — an arbitrary caller-invented
// id that owns nothing is rejected, so it can never become an identity.
async function resolveRespondentKey(ctx: Ctx, clientId: string): Promise<string> {
  if (ctx.viewer) return respondentKey(ctx, clientId);
  const key = `d:${clientId}`;
  const db = ctx.db<typeof schema>();
  const issued = await db
    .select()
    .from(schema.respondentCredentials)
    .where(eq(schema.respondentCredentials.credential, clientId));
  if (issued.length > 0) return key;
  const profiles = await db
    .select()
    .from(schema.respondents)
    .where(eq(schema.respondents.respondentKey, key));
  let owns = profiles.length > 0;
  if (!owns) {
    const existing = await db
      .select()
      .from(schema.votes)
      .where(eq(schema.votes.respondentKey, key));
    owns = existing.length > 0;
  }
  if (!owns) throw new Error("Unknown respondent credential");
  await db
    .insert(schema.respondentCredentials)
    .values({ credential: clientId, createdAt: new Date() })
    .onConflictDoNothing();
  return key;
}

const okResponse = z.object({ ok: z.literal(true) });

const suggestResponse = z.object({ ok: z.literal(true), cardId: z.number() });

const profileShape = z.object({ name: z.string(), email: z.string() });

function isOwner(ctx: Ctx): boolean {
  return ctx.viewer?.isOwner ?? false;
}

// ── Section gateway ────────────────────────────────────────────────
// Each section is independently open or locked, controlled by the
// organiser: any section can be opened or locked again, in any order.
// The open set lives in app_state under "open_areas" as a JSON list of
// area ids. State written by the earlier sequential gateway (a count
// under "open_sections") is honoured as the starting set — the first N
// sections open — and before either existed, the launch state applies:
// Direction and Audiences open, the other four locked.

const OPEN_AREAS_KEY = "open_areas";
const LEGACY_OPEN_COUNT_KEY = "open_sections";
const DEFAULT_OPEN_AREAS: readonly string[] = ["direction", "audiences"];

async function getOpenAreas(ctx: Ctx): Promise<Set<string>> {
  const db = ctx.db<typeof schema>();
  const rows = await db.select().from(schema.appState).where(eq(schema.appState.key, OPEN_AREAS_KEY));
  const raw = rows[0]?.value;
  if (raw !== undefined) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return new Set(parsed.filter((x): x is string => typeof x === "string" && AREAS.some((a) => a.id === x)));
      }
    } catch {
      // unreadable state: fall through to the legacy/default state
    }
  }
  const legacy = await db
    .select()
    .from(schema.appState)
    .where(eq(schema.appState.key, LEGACY_OPEN_COUNT_KEY));
  const legacyRaw = legacy[0]?.value;
  const legacyCount = legacyRaw === undefined ? NaN : Number.parseInt(legacyRaw, 10);
  if (Number.isFinite(legacyCount)) {
    const n = Math.min(Math.max(legacyCount, 0), AREAS.length);
    return new Set(AREAS.slice(0, n).map((a) => a.id));
  }
  return new Set(DEFAULT_OPEN_AREAS.filter((id) => AREAS.some((a) => a.id === id)));
}

function isAreaOpen(areaId: string, openAreas: ReadonlySet<string>): boolean {
  return openAreas.has(areaId);
}

async function saveOpenAreas(ctx: Ctx, openAreas: ReadonlySet<string>): Promise<void> {
  const db = ctx.db<typeof schema>();
  const value = JSON.stringify(AREAS.filter((a) => openAreas.has(a.id)).map((a) => a.id));
  await db
    .insert(schema.appState)
    .values({ key: OPEN_AREAS_KEY, value })
    .onConflictDoUpdate({ target: [schema.appState.key], set: { value } });
}

async function assertCardOpen(ctx: Ctx, card: CardDef): Promise<void> {
  // The organiser can work in any section, open or locked — the lock
  // is for stakeholders, so Ayham can review a section before opening it.
  if (isOwner(ctx)) return;
  const openAreas = await getOpenAreas(ctx);
  if (!isAreaOpen(card.area, openAreas)) {
    throw new Error("This section is not open yet.");
  }
}

// ── Card resolution (static catalog + stakeholder-suggested) ──────
// A card id either names a static catalog card or, at
// SUGGESTED_CARD_BASE + row id, a card a stakeholder suggested. Every
// ballot action resolves through here, so a suggested card obeys
// exactly the same rules (section gateway, answer shapes, notes) as a
// catalog card from the moment it is created.

async function suggestedCardDefs(ctx: Ctx): Promise<CardDef[]> {
  const db = ctx.db<typeof schema>();
  const rows = await db.select().from(schema.suggestedCards);
  return rows.map((r) => suggestedCardDef(r)).sort((a, b) => a.id - b.id);
}

async function resolveCard(ctx: Ctx, cardId: number): Promise<CardDef> {
  const card = CARD_MAP.get(cardId);
  if (card) return card;
  if (cardId > SUGGESTED_CARD_BASE) {
    const db = ctx.db<typeof schema>();
    const rows = await db
      .select()
      .from(schema.suggestedCards)
      .where(eq(schema.suggestedCards.id, cardId - SUGGESTED_CARD_BASE));
    const row = rows[0];
    if (row) return suggestedCardDef(row);
  }
  throw new Error(`Unknown card ${cardId}`);
}

const gatewayResponse = z.object({ openAreas: z.array(z.string()), totalSections: z.number() });

function gatewayState(openAreas: ReadonlySet<string>): z.infer<typeof gatewayResponse> {
  return {
    openAreas: AREAS.filter((a) => openAreas.has(a.id)).map((a) => a.id),
    totalSections: AREAS.length,
  };
}

// ── SYNC Assistant (askAssistant) ──────────────────────────────────
// The assistant's knowledge and rules live in assistant-knowledge.ts;
// here we only add the live context (the card on screen) and call the
// model. Plain fetch, no SDK: OpenAI when OPENAI_API_KEY is set,
// Anthropic otherwise when ANTHROPIC_API_KEY is set; ASSISTANT_MODEL
// overrides the model name for whichever provider is configured.

const ASSISTANT_RATE_LIMIT = 20;
const ASSISTANT_RATE_WINDOW_MS = 60 * 60 * 1000;
const assistantHits = new Map<string, number[]>();

function assistantRateLimited(key: string): boolean {
  const now = Date.now();
  const hits = (assistantHits.get(key) ?? []).filter((t) => now - t < ASSISTANT_RATE_WINDOW_MS);
  if (hits.length >= ASSISTANT_RATE_LIMIT) {
    assistantHits.set(key, hits);
    return true;
  }
  hits.push(now);
  assistantHits.set(key, hits);
  return false;
}

const ASSISTANT_FORM_LINES: Record<CardDef["form"], string> = {
  gate: "Answer type: one choice — Must have / Nice to have / Not needed (the stakeholder can also answer No view).",
  preference: "Answer type: single choice (picking one cancels the others), plus a No view option.",
  target: "Answer type: single choice (picking one cancels the others), plus a No view option.",
  threshold: "Answer type: single choice (picking one cancels the others), plus a No view option.",
  expectation: "Answer type: single choice (picking one cancels the others), plus a No view option.",
  multi: "Answer type: multiple choice — several options can be picked at once, plus a No view option.",
  ranking: "Answer type: ranking — the stakeholder orders up to three items (1st = 50 points, 2nd = 35, 3rd = 15).",
  number: "Answer type: a typed number.",
  open: "Answer type: free text — the stakeholder writes their own answer.",
  commitment: "Answer type: free text — the stakeholder writes their own answer.",
  matrix: "Answer type: a pricing matrix — one price is picked per row.",
};

function assistantCardContext(card: CardDef): string {
  const area = AREAS.find((a) => a.id === card.area);
  const lines: string[] = [
    "The user is currently looking at this card:",
    `Section: ${area ? `${area.name.en} / ${area.name.ar}` : card.area}`,
    `Question (English): ${card.q.en}`,
    `Question (Arabic): ${card.q.ar}`,
  ];
  if (card.note) {
    lines.push(`Short line (English): ${card.note.en}`);
    lines.push(`Short line (Arabic): ${card.note.ar}`);
  }
  if (card.hint) {
    lines.push(`Hint (English): ${card.hint.en}`);
    lines.push(`Hint (Arabic): ${card.hint.ar}`);
  }
  lines.push(ASSISTANT_FORM_LINES[card.form]);
  if (card.form === "matrix") {
    const rows = (card.matrixRows ?? []).map((r) => r.en).join("; ");
    const cols = (card.matrixCols ?? []).map((c) => `$${c}`).join(", ");
    if (rows) lines.push(`Matrix rows (one choice each): ${rows}`);
    if (cols) lines.push(`Price columns: ${cols}`);
    const extras = (card.matrixExtraCols ?? []).map((x) => x.en).join("; ");
    if (extras) lines.push(`Non-price choices per row: ${extras}`);
  } else if (card.form === "gate" || card.options) {
    const opts = cardOptions(card);
    lines.push(`Options (English): ${opts.map((o) => o.en).join(" | ")}`);
    lines.push(`Options (Arabic): ${opts.map((o) => o.ar).join(" | ")}`);
  }
  if (card.unit === "usd") lines.push("The typed number is in US dollars.");
  if (card.unit === "usdMonth") lines.push("The typed number is in US dollars per month.");
  if (card.suggestedBy) lines.push(`This card was suggested by a stakeholder (${card.suggestedBy}).`);
  return lines.join("\n");
}

async function callAssistantModel(
  system: string,
  history: { role: "user" | "assistant"; text: string }[],
  question: string,
): Promise<string> {
  const openAiKey = process.env.OPENAI_API_KEY;
  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  const modelOverride = process.env.ASSISTANT_MODEL;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25_000);
  try {
    if (openAiKey) {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${openAiKey}` },
        body: JSON.stringify({
          model: modelOverride ?? "gpt-4o-mini",
          messages: [
            { role: "system", content: system },
            ...history.map((m) => ({ role: m.role, content: m.text })),
            { role: "user", content: question },
          ],
          max_tokens: 400,
          temperature: 0.3,
        }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`Assistant model call failed (${res.status})`);
      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const text = data.choices?.[0]?.message?.content?.trim();
      if (!text) throw new Error("Assistant model returned an empty answer");
      return text;
    }
    if (anthropicKey) {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": anthropicKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: modelOverride ?? "claude-3-5-haiku-latest",
          system,
          messages: [
            ...history.map((m) => ({ role: m.role, content: m.text })),
            { role: "user", content: question },
          ],
          max_tokens: 400,
          temperature: 0.3,
        }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`Assistant model call failed (${res.status})`);
      const data = (await res.json()) as { content?: { type?: string; text?: string }[] };
      const text = (data.content ?? [])
        .filter((b) => b.type === "text" && typeof b.text === "string")
        .map((b) => b.text as string)
        .join("")
        .trim();
      if (!text) throw new Error("Assistant model returned an empty answer");
      return text;
    }
    throw new Error("Assistant is not configured");
  } finally {
    clearTimeout(timer);
  }
}

export const Actions = {
  getGateway: defineAction({
    description:
      "Returns which questionnaire sections the organiser has open right now. Sections are independent: each one is open or locked on its own, in any order (at launch, Direction and Audiences are open and the rest locked).",
    request: z.object({}),
    response: gatewayResponse,
    async handler(ctx): Promise<z.infer<typeof gatewayResponse>> {
      return gatewayState(await getOpenAreas(ctx));
    },
  }),

  setSectionOpen: defineAction({
    description:
      "Organiser only: opens or locks one questionnaire section for every respondent at once. Sections are independent — any section can be opened or locked again, in any order. Returns the new gateway state.",
    request: z.object({
      area: z.enum(AREAS.map((a) => a.id) as [string, ...string[]]),
      open: z.boolean(),
      respondentId: z.string().min(8).max(80).optional(),
    }),
    response: gatewayResponse,
    async handler(ctx, args): Promise<z.infer<typeof gatewayResponse>> {
      if (!isOwner(ctx)) throw new Error("Only the organiser can open or lock a section.");
      const openAreas = await getOpenAreas(ctx);
      if (args.open) openAreas.add(args.area);
      else openAreas.delete(args.area);
      await saveOpenAreas(ctx, openAreas);
      ctx.invalidateQueries();
      return gatewayState(openAreas);
    },
  }),

  issueRespondentCredential: defineAction({
    description:
      "Issues a new unguessable respondent credential from the server. A device without a verified viewer calls this once, stores the returned id, and presents it with every ballot action; the server accepts only credentials it issued (or adopted from a pre-existing ballot).",
    request: z.object({}),
    response: z.object({ respondentId: z.string() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const credential = crypto.randomUUID();
      await db
        .insert(schema.respondentCredentials)
        .values({ credential, createdAt: new Date() });
      return { respondentId: credential };
    },
  }),

  getSuggestedCards: defineAction({
    description:
      "Lists every card stakeholders have suggested (raw rows: id, section, text, optional short line, proposer name, the form the proposer picked, and — for multiple-choice and ranking cards — the proposer's options as a JSON array of strings): each one is already live in the section its proposer chose (there is no approval step), carrying the proposer's name. The client turns each row into a card with the catalog's suggestedCardDef.",
    request: z.object({}),
    response: z.object({
      cards: z.array(
        z.object({
          id: z.number(),
          area: z.string(),
          question: z.string(),
          line: z.string().nullable(),
          proposerName: z.string(),
          form: z.string(),
          options: z.string().nullable(),
        }),
      ),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.suggestedCards);
      return {
        cards: rows
          .map((r) => ({
            id: r.id,
            area: r.area,
            question: r.question,
            line: r.line,
            proposerName: r.proposerName,
            form: r.form,
            options: r.options,
          }))
          .sort((a, b) => a.id - b.id),
      };
    },
  }),

  suggestCard: defineAction({
    description:
      "Creates a new card suggested by a stakeholder: the proposer must choose which section it belongs to, and the card goes live immediately for everyone to vote on — no organiser approval step. A card suggested into a still-locked section waits there and becomes votable when the organiser opens that section. The card carries the proposer's registered name. The proposer also picks the card's form: the standard gate scale (the default), multiple choice, or ranking — the latter two carry two to six options written by the proposer, and from then on the card votes and aggregates exactly like a catalog card of the same form.",
    request: z.object({
      respondentId: z.string().min(8).max(80),
      area: z.enum(AREAS.map((a) => a.id) as [string, ...string[]]),
      question: z.string().trim().min(1).max(200),
      line: z.string().trim().max(200).default(""),
      form: z.enum(["gate", "multi", "ranking"]).default("gate"),
      options: z.array(z.string().trim().min(1).max(80)).max(6).default([]),
    }),
    response: suggestResponse,
    async handler(ctx, args): Promise<z.infer<typeof suggestResponse>> {
      const db = ctx.db<typeof schema>();
      const key = await resolveRespondentKey(ctx, args.respondentId);
      const profiles = await db
        .select()
        .from(schema.respondents)
        .where(eq(schema.respondents.respondentKey, key));
      const profile = profiles[0];
      if (!profile) throw new Error("Register your name before suggesting a card.");
      if (args.form === "gate" && args.options.length > 0) {
        throw new Error("A standard-scale card takes no options.");
      }
      if (args.form !== "gate") {
        if (args.options.length < 2) {
          throw new Error("A multiple-choice or ranking card needs at least two options.");
        }
        if (new Set(args.options).size !== args.options.length) {
          throw new Error("Options must be distinct.");
        }
      }
      const inserted = await db
        .insert(schema.suggestedCards)
        .values({
          respondentKey: key,
          proposerName: profile.name,
          area: args.area,
          question: args.question,
          line: args.line ? args.line : null,
          form: args.form,
          options: args.form === "gate" ? null : JSON.stringify(args.options),
          createdAt: new Date(),
        })
        .returning({ id: schema.suggestedCards.id });
      const row = inserted[0];
      if (!row) throw new Error("Could not save the suggested card.");
      ctx.invalidateQueries();
      return { ok: true as const, cardId: SUGGESTED_CARD_BASE + row.id };
    },
  }),

  getMyBallot: defineAction({
    description: "Returns the current respondent's own answers and notes, one per card they have touched.",
    request: z.object({ respondentId: z.string().min(8).max(80) }),
    response: z.object({ votes: z.array(voteShape) }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.votes)
        .where(eq(schema.votes.respondentKey, await resolveRespondentKey(ctx, args.respondentId)));
      return { votes: rows.map(toVote) };
    },
  }),

  getMyProfile: defineAction({
    description:
      "Returns the current respondent's onboarding profile (name and email) if they have completed the single onboarding screen, plus whether the viewer is the organiser.",
    request: z.object({ respondentId: z.string().min(8).max(80) }),
    response: z.object({ profile: profileShape.nullable(), isOwner: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.respondents)
        .where(eq(schema.respondents.respondentKey, await resolveRespondentKey(ctx, args.respondentId)));
      const row = rows[0];
      return {
        profile: row ? { name: row.name, email: row.email } : null,
        isOwner: isOwner(ctx),
      };
    },
  }),

  registerProfile: defineAction({
    description:
      "Saves the respondent's name and email from the single onboarding screen, linked to their respondent key so every vote they cast is attributable to them. No password is involved. The email is the identity key: if a respondent already exists under the same email (entered before, on another device or browser), this device adopts that respondent — the response carries their original respondent id as adoptedRespondentId and the client switches to it, so the person's earlier votes are simply there. Otherwise adoptedRespondentId is null.",
    request: z.object({
      respondentId: z.string().min(8).max(80),
      name: z.string().trim().min(1).max(120),
      email: z.string().trim().email().max(200),
    }),
    response: z.object({ ok: z.literal(true), adoptedRespondentId: z.string().nullable() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const key = await resolveRespondentKey(ctx, args.respondentId);
      const now = new Date();
      // Email is the identity key: an existing respondent under the same
      // email (any casing) is the same person returning on a new device
      // or browser. Adopt that respondent instead of creating a second
      // one. Only a `u:` key can be adopted — presenting its credential
      // must reproduce the same key.
      const everyone = await db.select().from(schema.respondents);
      const existing = everyone.find(
        (r: { respondentKey: string; email: string }) =>
          r.respondentKey !== key && r.email.trim().toLowerCase() === args.email.toLowerCase(),
      );
      if (existing && existing.respondentKey.startsWith("u:")) {
        const adoptedId = existing.respondentKey.slice(2);
        await db
          .insert(schema.respondentCredentials)
          .values({ credential: adoptedId, createdAt: now })
          .onConflictDoNothing();
        await db
          .update(schema.respondents)
          .set({ name: args.name, email: args.email, updatedAt: now })
          .where(eq(schema.respondents.respondentKey, existing.respondentKey));
        ctx.invalidateQueries();
        return { ok: true as const, adoptedRespondentId: adoptedId };
      }
      await db
        .insert(schema.respondents)
        .values({ respondentKey: key, name: args.name, email: args.email, createdAt: now, updatedAt: now })
        .onConflictDoUpdate({
          target: [schema.respondents.respondentKey],
          set: { name: args.name, email: args.email, updatedAt: now },
        });
      ctx.invalidateQueries();
      return { ok: true as const, adoptedRespondentId: null };
    },
  }),

  signOut: defineAction({
    description:
      "Signs this device out: the standalone server expires the identity cookie on this response. The client also discards its stored credential, so the next visit starts at the onboarding screen — entering the same email there adopts the respondent and their votes again.",
    request: z.object({}),
    response: okResponse,
    async handler(): Promise<z.infer<typeof okResponse>> {
      return { ok: true as const };
    },
  }),

  getOwnerOverview: defineAction({
    description:
      "Organiser only: lists every named stakeholder with their completion progress and their per-card answers, so the organiser can see who voted what.",
    request: z.object({ respondentId: z.string().min(8).max(80).optional() }),
    response: z.object({
      respondents: z.array(
        z.object({
          respondentKey: z.string(),
          name: z.string(),
          email: z.string(),
          answered: z.number(),
          votes: z.array(voteShape),
        }),
      ),
    }),
    async handler(ctx) {
      if (!isOwner(ctx)) throw new Error("Only the organiser can see individual votes.");
      const db = ctx.db<typeof schema>();
      const people = await db.select().from(schema.respondents);
      const allVotes = await db.select().from(schema.votes);
      // Progress counts answers on cards that exist today (catalog +
      // suggested): answers left on since-removed cards stay stored
      // but are not progress toward the current questionnaire.
      const knownIds = new Set([...CARDS, ...(await suggestedCardDefs(ctx))].map((c) => c.id));
      const byKey = new Map<string, VoteRow[]>();
      for (const row of allVotes) {
        const list = byKey.get(row.respondentKey) ?? [];
        list.push(row);
        byKey.set(row.respondentKey, list);
      }
      const respondents = people
        .map((p) => {
          const rows = byKey.get(p.respondentKey) ?? [];
          const votes = rows.map(toVote).sort((a, b) => a.cardId - b.cardId);
          return {
            respondentKey: p.respondentKey,
            name: p.name,
            email: p.email,
            answered: votes.filter((v) => v.kind !== "none" && knownIds.has(v.cardId)).length,
            votes,
          };
        })
        .sort((a, b) => a.name.localeCompare(b.name));
      return { respondents };
    },
  }),

  removeRespondent: defineAction({
    description:
      "Organiser only: permanently removes one stakeholder and all of their votes — for clearing duplicate test registrations. The organiser cannot remove their own account, and the very first registered respondent (the original organiser anchor) cannot be removed. Cards the person suggested stay live; they carry the proposer's name as a snapshot.",
    request: z.object({
      respondentId: z.string().min(8).max(80),
      targetKey: z.string().min(8).max(120),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      if (!isOwner(ctx)) throw new Error("Only the organiser can remove a stakeholder.");
      const db = ctx.db<typeof schema>();
      const ownKey = await resolveRespondentKey(ctx, args.respondentId);
      if (args.targetKey === ownKey) throw new Error("You cannot remove your own account.");
      const first = await db.select().from(schema.respondents).orderBy(schema.respondents.id).limit(1);
      if (first.length > 0 && first[0].respondentKey === args.targetKey) {
        throw new Error("The original organiser account cannot be removed.");
      }
      await db.delete(schema.votes).where(eq(schema.votes.respondentKey, args.targetKey));
      await db.delete(schema.respondents).where(eq(schema.respondents.respondentKey, args.targetKey));
      const credential = args.targetKey.startsWith("d:") ? args.targetKey.slice(2) : args.targetKey;
      await db
        .delete(schema.respondentCredentials)
        .where(eq(schema.respondentCredentials.credential, credential));
      return { ok: true as const };
    },
  }),

  castVote: defineAction({
    description:
      "Saves (or replaces) the respondent's answer to one card: a tapped option, a set of selections on a multiple-choice card (an empty set clears the answer), a No view, a ranking of one to three items saved on every tap (an empty ranking clears the answer), a typed number, free text, or a pricing-matrix answer (one price-column index per row, null for a row not yet priced; all null clears the answer). Any note already on the card is kept.",
    request: z.object({
      respondentId: z.string().min(8).max(80),
      cardId: z.number().int().min(1).max(SUGGESTED_CARD_BASE + 999999),
      kind: z.enum(["option", "noview", "ranking", "number", "text", "multi", "matrix"]),
      optionIndex: z.number().int().min(0).max(16).nullable().default(null),
      ranking: z.array(z.number().int().min(0).max(16)).nullable().default(null),
      selections: z.array(z.number().int().min(0).max(9)).nullable().default(null),
      matrix: z.array(z.number().int().min(0).max(9).nullable()).max(12).nullable().default(null),
      numberValue: z.number().positive().max(100_000_000).nullable().default(null),
      textValue: z.string().trim().min(1).max(2000).nullable().default(null),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const card = await resolveCard(ctx, args.cardId);
      // Section gateway: a card in a still-locked section cannot be
      // voted on by stakeholders — the section opens for everyone at
      // once. The organiser is exempt: he can enter and vote in a
      // locked section while it stays closed to everyone else.
      const openAreas = await getOpenAreas(ctx);
      if (!isOwner(ctx) && !isAreaOpen(card.area, openAreas)) throw new Error("This section is not open yet.");
      // The answer shape must match the card's form.
      if (args.kind === "option") {
        if (
          card.form === "ranking" ||
          card.form === "number" ||
          card.form === "open" ||
          card.form === "commitment" ||
          card.form === "multi" ||
          card.form === "matrix"
        ) {
          throw new Error(`Card ${args.cardId} does not take an option answer`);
        }
        if (args.optionIndex === null) throw new Error("An option answer needs an option index");
        if (args.optionIndex >= cardOptions(card).length) throw new Error("Option out of range");
      }
      if (args.kind === "matrix") {
        if (card.form !== "matrix") throw new Error(`Card ${args.cardId} is not a matrix card`);
        const picks = args.matrix ?? [];
        const rowCount = card.matrixRows?.length ?? 0;
        const colCount = (card.matrixCols?.length ?? 0) + (card.matrixExtraCols?.length ?? 0);
        // A matrix answer carries exactly one entry per row: a price
        // column index, or null while that row is unpriced. Every tap
        // saves, so a partially priced matrix is a valid saved answer;
        // an all-null matrix clears the answer (any note is kept).
        if (picks.length !== rowCount) throw new Error("A matrix answer needs one entry per row");
        if (picks.some((p) => p !== null && (p < 0 || p >= colCount))) throw new Error("Matrix price out of range");
      }
      if (args.kind === "multi") {
        if (card.form !== "multi") throw new Error(`Card ${args.cardId} is not a multiple-choice card`);
        const sel = args.selections ?? [];
        // An empty selection set is allowed: selections save on every
        // tick, so unticking the last option clears the voter's answer
        // on the card (any note on the card is kept).
        if (new Set(sel).size !== sel.length) throw new Error("Selections must be distinct");
        const itemCount = card.options?.length ?? 0;
        if (sel.some((i) => i < 0 || i >= itemCount)) throw new Error("Selection out of range");
      }
      if (args.kind === "ranking") {
        if (card.form !== "ranking") throw new Error(`Card ${args.cardId} is not a ranking card`);
        const r = args.ranking ?? [];
        // Rankings save on every tap, so a partial ranking (one or two
        // picks) is a valid saved answer: each picked position earns its
        // weighted points (50/35/15). An empty ranking clears the answer
        // (any note on the card is kept), like unticking every option on
        // a multiple-choice card.
        if (r.length > 3) throw new Error("A ranking orders at most three items");
        if (new Set(r).size !== r.length) throw new Error("Ranking items must be distinct");
        const itemCount = card.options?.length ?? 0;
        if (r.some((i) => i < 0 || i >= itemCount)) throw new Error("Ranking item out of range");
      }
      if (args.kind === "number") {
        if (card.form !== "number") throw new Error(`Card ${args.cardId} is not a number card`);
        if (args.numberValue === null) throw new Error("A number answer needs a value");
      }
      if (args.kind === "text") {
        if (card.form !== "open" && card.form !== "commitment") throw new Error(`Card ${args.cardId} is not a text card`);
        if (!args.textValue) throw new Error("A text answer cannot be empty");
      }
      if (args.kind === "noview" && card.form === "matrix") {
        throw new Error(`Card ${args.cardId} has no No view state`);
      }

      const db = ctx.db<typeof schema>();
      const key = await resolveRespondentKey(ctx, args.respondentId);
      const now = new Date();
      const clearedMulti = args.kind === "multi" && (args.selections ?? []).length === 0;
      const clearedRanking = args.kind === "ranking" && (args.ranking ?? []).length === 0;
      const clearedMatrix = args.kind === "matrix" && (args.matrix ?? []).every((p) => p === null);
      const values = {
        respondentKey: key,
        cardId: args.cardId,
        kind: clearedMulti || clearedRanking || clearedMatrix ? ("none" as const) : args.kind,
        optionIndex: args.kind === "option" ? args.optionIndex : null,
        ranking: args.kind === "ranking" && !clearedRanking ? JSON.stringify(args.ranking) : null,
        selections:
          args.kind === "multi" && !clearedMulti
            ? JSON.stringify([...(args.selections ?? [])].sort((a, b) => a - b))
            : null,
        matrix: args.kind === "matrix" && !clearedMatrix ? JSON.stringify(args.matrix) : null,
        numberValue: args.kind === "number" ? args.numberValue : null,
        textValue: args.kind === "text" ? args.textValue : null,
        createdAt: now,
        updatedAt: now,
      };
      await db
        .insert(schema.votes)
        .values(values)
        .onConflictDoUpdate({
          target: [schema.votes.respondentKey, schema.votes.cardId],
          set: {
            kind: values.kind,
            optionIndex: values.optionIndex,
            ranking: values.ranking,
            selections: values.selections,
            matrix: values.matrix,
            numberValue: values.numberValue,
            textValue: values.textValue,
            updatedAt: now,
          },
        });
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  setNote: defineAction({
    description:
      "Saves or clears the respondent's note on one card: a short title (at most six words), an optional reason chip (too big, too small, wrong priority, unclear, other), and/or a short description. The title and description show on the card itself. Totals stay anonymous; the note is the respondent's own.",
    request: z.object({
      respondentId: z.string().min(8).max(80),
      cardId: z.number().int().min(1).max(SUGGESTED_CARD_BASE + 999999),
      reason: z.enum(NOTE_REASONS).nullable().default(null),
      title: z
        .string()
        .trim()
        .max(80)
        .refine((t) => t === "" || t.split(/\s+/).length <= 6, "A note title is at most six words")
        .default(""),
      text: z.string().trim().max(200).default(""),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const card = await resolveCard(ctx, args.cardId);
      await assertCardOpen(ctx, card);
      const db = ctx.db<typeof schema>();
      const key = await resolveRespondentKey(ctx, args.respondentId);
      const now = new Date();
      const noteReason = args.reason;
      const noteTitle = args.title ? args.title : null;
      const noteText = args.text ? args.text : null;
      await db
        .insert(schema.votes)
        .values({
          respondentKey: key,
          cardId: args.cardId,
          kind: "none",
          noteReason,
          noteTitle,
          noteText,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: [schema.votes.respondentKey, schema.votes.cardId],
          set: { noteReason, noteTitle, noteText, updatedAt: now },
        });
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  getResults: defineAction({
    description:
      "Aggregates every respondent's answers per card: option counts and No view counts (excluded from percentages), ranking position counts, salary number summaries, open-text answers, per-row price counts on the pricing-matrix card, and the distinct voter count.",
    request: z.object({}),
    response: z.object({
      voterCount: z.number(),
      cards: z.array(
        z.object({
          cardId: z.number(),
          total: z.number(),
          noView: z.number(),
          counts: z.array(z.number()),
          rankCounts: z.array(z.array(z.number())).nullable(),
          matrixCounts: z.array(z.array(z.number())).nullable(),
          numbers: z
            .object({ count: z.number(), average: z.number(), min: z.number(), max: z.number() })
            .nullable(),
          texts: z.array(z.string()),
        }),
      ),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const allRows = await db.select().from(schema.votes);
      // Section gateway: answers on cards in still-locked sections stay
      // stored but out of the aggregates until the organiser opens that
      // section — then they count exactly as before. Stakeholder-
      // suggested cards aggregate exactly like catalog cards; answers
      // on cards that no longer exist (the removed programme cards)
      // stay stored but out of the aggregates.
      const openAreas = await getOpenAreas(ctx);
      const allCards = [...CARDS, ...(await suggestedCardDefs(ctx))];
      const defById = new Map(allCards.map((c) => [c.id, c]));
      const ownerView = isOwner(ctx);
      const rows = allRows.filter((r) => {
        const card = defById.get(r.cardId);
        return card !== undefined && (ownerView || isAreaOpen(card.area, openAreas));
      });
      const voters = new Set<string>();
      for (const row of rows) {
        if (row.kind !== "none") voters.add(row.respondentKey);
      }
      const cards = allCards.map((card) => {
        const mine = rows.filter((r) => r.cardId === card.id);
        // Option counts: three slots for the three-option forms, but a
        // multiple-choice card carries one slot per option (the
        // lounges card has four).
        const counts =
          card.form === "multi" || card.form === "gate" || card.form === "preference" || card.form === "target"
            ? cardOptions(card).map(() => 0)
            : [0, 0, 0];
        let noView = 0;
        let total = 0;
        let rankCounts: number[][] | null = null;
        let matrixCounts: number[][] | null = null;
        const nums: number[] = [];
        const texts: string[] = [];
        // Only answers whose shape matches the card's current form count:
        // cards whose form changed in the mind-map restructure (e.g. the
        // money cards that became numeric input) may still hold older
        // answers in the previous shape.
        const matchesForm = (kind: string): boolean => {
          if (card.form === "ranking") return kind === "ranking";
          if (card.form === "number") return kind === "number" || kind === "noview";
          if (card.form === "open" || card.form === "commitment") return kind === "text" || kind === "noview";
          if (card.form === "multi") return kind === "multi" || kind === "noview";
          if (card.form === "matrix") return kind === "matrix";
          return kind === "option" || kind === "noview";
        };
        for (const row of mine) {
          if (!matchesForm(row.kind)) continue;
          if (row.kind === "multi") {
            // One voter, possibly several selections: the voter counts
            // once in the total, and each selected option gains a count.
            total += 1;
            for (const idx of toVote(row).selections ?? []) {
              const cur = counts[idx];
              if (cur !== undefined) counts[idx] = cur + 1;
            }
          } else if (row.kind === "option" && row.optionIndex !== null) {
            const cur = counts[row.optionIndex];
            if (cur !== undefined) {
              counts[row.optionIndex] = cur + 1;
              total += 1;
            }
          } else if (row.kind === "noview") {
            noView += 1;
          } else if (row.kind === "ranking") {
            total += 1;
            if (!rankCounts) {
              rankCounts = Array.from({ length: cardOptions(card).length }, () => [0, 0, 0]);
            }
            const v = toVote(row).ranking ?? [];
            v.forEach((item, pos) => {
              const cell = rankCounts?.[item]?.[pos];
              if (cell !== undefined && rankCounts) rankCounts[item]![pos] = cell + 1;
            });
          } else if (row.kind === "matrix") {
            // One voter, one price per row: the voter counts once in
            // the total, and each priced row adds one count to that
            // row's chosen price column.
            total += 1;
            if (!matrixCounts) {
              matrixCounts = (card.matrixRows ?? []).map(() => Array((card.matrixCols?.length ?? 0) + (card.matrixExtraCols?.length ?? 0)).fill(0));
            }
            const picks = toVote(row).matrix ?? [];
            picks.forEach((col, rowIdx) => {
              if (col === null) return;
              const cell = matrixCounts?.[rowIdx]?.[col];
              if (cell !== undefined && matrixCounts) matrixCounts[rowIdx]![col] = cell + 1;
            });
          } else if (row.kind === "number" && row.numberValue !== null) {
            nums.push(row.numberValue);
            total += 1;
          } else if (row.kind === "text" && row.textValue) {
            texts.push(row.textValue);
            total += 1;
          }
        }
        return {
          cardId: card.id,
          total,
          noView,
          counts,
          rankCounts,
          matrixCounts,
          numbers:
            nums.length > 0
              ? {
                  count: nums.length,
                  average: Math.round(nums.reduce((a, b) => a + b, 0) / nums.length),
                  min: Math.min(...nums),
                  max: Math.max(...nums),
                }
              : null,
          texts: texts.slice(0, 200),
        };
      });
      return { voterCount: voters.size, cards };
    },
  }),

  askAssistant: defineAction({
    description:
      "The SYNC Assistant: answers a stakeholder's question about the card they are currently looking at (cardId is sent automatically by the client) or about summit concepts, in plain words and in the language the question was written in. It explains ONLY — it never recommends an answer and never sees anyone's votes. The model is called server-side with the reviewed knowledge pack (assistant-knowledge.ts) as its system prompt; with no model key configured it returns notConfigured and the client shows a friendly 'not available yet' note instead.",
    request: z.object({
      respondentId: z.string().min(8).max(80).optional(),
      cardId: z.number().int().min(1).max(SUGGESTED_CARD_BASE + 999999).optional(),
      lang: z.enum(["en", "ar"]),
      question: z.string().trim().min(1).max(1000),
      history: z
        .array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().min(1).max(2000) }))
        .max(6)
        .optional(),
    }),
    response: z.object({
      ok: z.boolean(),
      answer: z.string().nullable(),
      notConfigured: z.boolean(),
      rateLimited: z.boolean(),
      error: z.string().nullable(),
    }),
    async handler(
      ctx: Ctx,
      args: {
        respondentId?: string;
        cardId?: number;
        lang: "en" | "ar";
        question: string;
        history?: { role: "user" | "assistant"; text: string }[];
      },
    ): Promise<{
      ok: boolean;
      answer: string | null;
      notConfigured: boolean;
      rateLimited: boolean;
      error: string | null;
    }> {
      const base = { answer: null, notConfigured: false, rateLimited: false, error: null as string | null };
      if (!process.env.OPENAI_API_KEY && !process.env.ANTHROPIC_API_KEY) {
        return { ...base, ok: false, notConfigured: true };
      }
      // Simple in-memory rate limit: 20 questions per respondent (or
      // per viewer / anonymous caller) per hour — enough for a voting
      // session, tight enough to keep a leaked link from running up
      // the model bill.
      const rateKey = args.respondentId ?? (ctx.viewer ? respondentKey(ctx, "") : "anonymous");
      if (assistantRateLimited(rateKey)) {
        return { ...base, ok: false, rateLimited: true };
      }
      let cardContext = "";
      if (args.cardId !== undefined) {
        try {
          cardContext = assistantCardContext(await resolveCard(ctx, args.cardId));
        } catch {
          // An unknown card id never breaks the assistant: it just
          // answers without a current card.
          cardContext = "";
        }
      }
      const system =
        ASSISTANT_KNOWLEDGE +
        (cardContext ? `\n\n## The card on screen right now\n${cardContext}` : "") +
        `\n\nThe app interface language right now is ${args.lang === "ar" ? "Arabic" : "English"}; if the language of the user's question is unclear, answer in that language.`;
      try {
        const answer = await callAssistantModel(system, (args.history ?? []).slice(-6), args.question);
        return { ...base, ok: true, answer };
      } catch {
        return { ...base, ok: false, error: "failed" };
      }
    },
  }),
} satisfies ActionsModule;
