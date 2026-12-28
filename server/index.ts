// Standalone runtime for the SYNC Vote clone.
//
// This file is the platform-layer replacement: the original app runs on
// the Muse/@hatch runtime, which supplies `ctx` (database, viewer,
// query invalidation) and dispatches POST ./actions requests to the
// handlers in server/src/actions.ts. Here, a plain Bun server supplies
// the same ctx shape and the same wire format, so actions.ts, the
// client, and the drizzle schema run completely unchanged.
//
// Identity: there is no Muse viewer outside the platform. A request's
// respondent credential — the server-issued id the client stores in
// localStorage and passes as `respondentId` (mirrored into a cookie so
// the argument-less organiser actions can identify the caller too) —
// becomes a synthetic "local" viewer keyed `u:<credential>`, exactly
// like the original keys a verified viewer's ballot. The organiser is
// the FIRST registered respondent: their requests carry
// `viewer.isOwner = true`, everyone else's false. See PORTING.md.

import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { eq } from "drizzle-orm";
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { Actions } from "./src/actions";
import * as schema from "./src/schema";

const ROOT = join(import.meta.dir, "..");
const CLIENT_DIST = join(ROOT, "client", "dist");
const DATA_DIR = process.env.DATA_DIR ?? join(ROOT, "data");
const PORT = Number(process.env.PORT ?? 3000);
const SLUG = "sync-vote";
const COOKIE_NAME = "sync-vote-respondent";

// ── Database ────────────────────────────────────────────────────────
mkdirSync(DATA_DIR, { recursive: true });
const sqlite = new Database(join(DATA_DIR, "app.db"), { create: true });
sqlite.exec("PRAGMA journal_mode = WAL;");
const db = drizzle(sqlite, { schema });
migrate(db, { migrationsFolder: join(ROOT, "drizzle") });

// ── Identity ────────────────────────────────────────────────────────
// The respondent key a verified viewer produces in actions.ts is
// `u:<userId>`; we set userId to the respondent credential so every
// row a device writes carries one stable key, `u:<credential>`.
async function firstRespondentKey(): Promise<string | null> {
  const rows = await db
    .select({ respondentKey: schema.respondents.respondentKey })
    .from(schema.respondents)
    .orderBy(schema.respondents.id)
    .limit(1);
  return rows[0]?.respondentKey ?? null;
}

// Permanent organiser emails (Ayham's fix, 2026-12-28): a respondent
// whose registered email is on this list is ALWAYS an organiser,
// whatever order they registered in — so the organiser can never be
// locked out by losing the browser that happened to register first.
// Set OWNER_EMAILS (comma-separated) in the environment to change the
// list without a code change; the fallback is Ayham's own address.
const OWNER_EMAILS = new Set(
  (process.env.OWNER_EMAILS ?? "a.alani@grimmor.com")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean),
);

async function isOwnerCredential(credential: string): Promise<boolean> {
  const key = `u:${credential}`;
  if ((await firstRespondentKey()) === key) return true;
  const rows = await db
    .select({ email: schema.respondents.email })
    .from(schema.respondents)
    .where(eq(schema.respondents.respondentKey, key))
    .limit(1);
  const email = rows[0]?.email?.trim().toLowerCase();
  return !!email && OWNER_EMAILS.has(email);
}

function cookieCredential(req: Request): string | null {
  const header = req.headers.get("cookie");
  if (!header) return null;
  for (const part of header.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === COOKIE_NAME) {
      const value = decodeURIComponent(rest.join("="));
      return value.length > 0 ? value : null;
    }
  }
  return null;
}

function expiredRespondentCookie(req: Request): string {
  const secure =
    req.headers.get("x-forwarded-proto") === "https" || new URL(req.url).protocol === "https:";
  return `${COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax; HttpOnly${secure ? "; Secure" : ""}`;
}

function respondentCookie(req: Request, credential: string): string {
  const secure =
    req.headers.get("x-forwarded-proto") === "https" || new URL(req.url).protocol === "https:";
  return (
    `${COOKIE_NAME}=${encodeURIComponent(credential)}; Path=/; Max-Age=31536000; ` +
    `SameSite=Lax; HttpOnly${secure ? "; Secure" : ""}`
  );
}

// ── ctx ─────────────────────────────────────────────────────────────
// Only the fields actions.ts actually reads are real: `db`, `viewer`,
// `invalidateQueries`. The rest of the platform surface is present so
// the ctx shape matches, and fails loudly if it is ever used.
async function makeCtx(req: Request, args: unknown) {
  const argCredential =
    typeof args === "object" && args !== null && "respondentId" in args
      ? (args as { respondentId?: unknown }).respondentId
      : undefined;
  const credential =
    (typeof argCredential === "string" && argCredential.length > 0 ? argCredential : null) ??
    cookieCredential(req);

  let viewer: unknown;
  if (credential) {
    viewer = {
      source: "local",
      authenticated: true,
      spaceSlug: SLUG,
      userId: credential,
      ownerUserId: credential,
      isOwner: await isOwnerCredential(credential),
    };
  }

  const unavailable = (what: string) => () => {
    throw new Error(`${what} is not available in the standalone runtime`);
  };
  return {
    slug: SLUG,
    invocationId: crypto.randomUUID(),
    spaceDir: ROOT,
    db: () => db,
    viewer,
    blobs: {
      put: unavailable("ctx.blobs"),
      getUrl: unavailable("ctx.blobs"),
      delete: unavailable("ctx.blobs"),
      head: unavailable("ctx.blobs"),
      list: unavailable("ctx.blobs"),
    },
    // No host bridge exists to push invalidations to other clients;
    // the calling client invalidates its own queries after a mutation
    // (App.tsx does this in its mutation handlers).
    invalidateQueries: () => {},
    emit: () => {},
    executePrivileged: unavailable("ctx.executePrivileged"),
    agent: new Proxy({}, { get: () => unavailable("ctx.agent") }),
    inference: new Proxy({}, { get: () => unavailable("ctx.inference") }),
    tool: new Proxy({}, { get: () => unavailable("ctx.tool") }),
  };
}

// ── Action dispatch ─────────────────────────────────────────────────
// Wire format identical to the platform worker: the client POSTs
// {action, args, actionCallId} and reads `{data}` on success; a
// rejected request is `{error: "invalid args: <zod issues JSON>"}` and
// a handler's own error is `{error: <message>}`.
type ActionDef = {
  request: { safeParse: (v: unknown) => { success: boolean; data?: unknown; error?: { issues: unknown } } };
  response: { parse: (v: unknown) => unknown };
  handler: (ctx: unknown, args: never) => Promise<unknown>;
};

async function handleAction(req: Request): Promise<Response> {
  let body: { action?: unknown; args?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return Response.json({ error: "invalid request body" }, { status: 400 });
  }
  const name = typeof body.action === "string" ? body.action : "";
  const def = (Actions as Record<string, ActionDef>)[name];
  if (!def) {
    return Response.json({ error: `unknown action: ${name}` }, { status: 404 });
  }
  const parsed = def.request.safeParse(body.args ?? {});
  if (!parsed.success) {
    return Response.json(
      { error: `invalid args: ${JSON.stringify(parsed.error?.issues ?? [])}` },
      { status: 400 },
    );
  }
  const args = parsed.data;
  const ctx = await makeCtx(req, args);
  let result: unknown;
  try {
    result = await def.handler(ctx, args as never);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return Response.json({ error: message }, { status: 400 });
  }
  try {
    result = def.response.parse(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return Response.json({ error: `response validation failed: ${message}` }, { status: 500 });
  }
  const headers = new Headers({ "content-type": "application/json" });
  // Keep the identity cookie in step with the credential this device
  // presents, so argument-less organiser actions (setSectionOpen,
  // getOwnerOverview) recognise the caller. A freshly issued
  // credential is adopted the same way.
  const presented =
    typeof (args as { respondentId?: unknown })?.respondentId === "string"
      ? (args as { respondentId: string }).respondentId
      : name === "issueRespondentCredential"
        ? (result as { respondentId?: string }).respondentId
        : undefined;
  if (presented) headers.set("set-cookie", respondentCookie(req, presented));
  else if (name === "signOut") headers.set("set-cookie", expiredRespondentCookie(req));
  return new Response(JSON.stringify({ data: result }), { status: 200, headers });
}

// ── Static client ───────────────────────────────────────────────────
function serveStatic(pathname: string): Response | null {
  const rel = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const filePath = join(CLIENT_DIST, rel);
  if (!filePath.startsWith(CLIENT_DIST)) return null;
  if (existsSync(filePath) && !filePath.endsWith("/")) {
    const file = Bun.file(filePath);
    if (file.size > 0 || rel !== "index.html") {
      return new Response(file, {
        headers: rel.startsWith("assets/")
          ? { "cache-control": "public, max-age=31536000, immutable" }
          : { "cache-control": "no-cache" },
      });
    }
  }
  // SPA fallback: extension-less paths get the app shell.
  if (!/\.[a-z0-9]+$/i.test(rel)) {
    return new Response(Bun.file(join(CLIENT_DIST, "index.html")), {
      headers: { "cache-control": "no-cache" },
    });
  }
  return null;
}

const server = Bun.serve({
  port: PORT,
  hostname: "0.0.0.0",
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === "/actions" && req.method === "POST") {
      return handleAction(req);
    }
    if (url.pathname === "/healthz") {
      return new Response("ok");
    }
    if (req.method === "GET" || req.method === "HEAD") {
      const res = serveStatic(url.pathname);
      if (res) return res;
    }
    return new Response("Not found", { status: 404 });
  },
});

console.log(`SYNC Vote (standalone) listening on http://localhost:${server.port}`);
console.log(`Data directory: ${DATA_DIR}`);
