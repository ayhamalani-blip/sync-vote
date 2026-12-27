# Porting notes — how this clone differs from the Muse Space original

The goal of this port is a **clone, not a rebuild**: the app code is the
original's code, copied verbatim, and only the Muse *platform layer*
underneath it was replaced. The proof is in the build output — the
client bundle this repo produces is **byte-identical** to the original
Space's published build (same hashed asset names and contents:
`assets/index-7krchejh.js`, `assets/index-y9jmadjp.css`,
`assets/sync-logo-x86nzs9r.png`, `index.html`).

## Copied verbatim (byte-identical to `ts-spaces/sync-vote/`)

- `client/index.html`, `client/build.mjs`
- `client/src/App.tsx` (all 3,744 lines), `client/src/api.ts`,
  `client/src/main.tsx`, `client/src/theme.css`,
  `client/src/globals.d.ts`, `client/src/assets/sync-logo.png`
- `client/tsconfig.json`, `server/tsconfig.json`, `tsconfig.base.json`,
  `bunfig.toml`
- `server/src/actions.ts` — every action handler, unchanged
- `server/src/catalog.ts` — the full bilingual card catalog, unchanged
- `server/src/schema.ts` — the drizzle schema, unchanged
- `drizzle/0001…0009_*.sql` and `drizzle/meta/_journal.json` — the
  original migrations, applied as-is

## The platform layer, replaced

| Original (Muse platform) | Clone |
|---|---|
| `@hatch/space-sdk` installed from a platform-local tarball | The **same SDK build**, vendored into `vendor/space-sdk/` (copied from the original's installed `node_modules/@hatch/space-sdk`, byte-identical) and referenced as `file:./vendor/space-sdk`. The client therefore runs the platform's own `createActionClient`, `spaceQueryClient`, failure notices and styles — untouched. |
| Platform worker dispatches `POST ./actions` to `server/src/actions.ts`, validating against the zod request/response schemas | `server/index.ts` (new, ~230 lines, the only substantial new code): a Bun server that dispatches the same POST format (`{action, args}` → `{data}` / `{error}`), validates with the same schemas, and returns the platform's exact error format (`invalid args: <zod issues JSON>`). |
| `ctx.db` — platform SQLite (LibSQL) | `ctx.db` — drizzle over `bun:sqlite`, same schema, database file at `data/app.db` (WAL mode). |
| `ctx.viewer` — the Muse-verified viewer; the owner is the Space's owner | No Muse viewer exists standalone. See "Identity" below. |
| `ctx.invalidateQueries()` — host bridge pushes refetches to other open clients | No-op. The calling client invalidates its own queries after every mutation (App.tsx does this itself); other open clients refetch on the query client's normal schedule instead of instantly. This is the one behaviour that is *eventual* rather than *live*. |
| `space.json`, `.space-build*`, `app.db`, `audits/`, `.harness/` | Not copied (platform bookkeeping and the original's live data). The clone starts with an empty database. |
| Client build via the platform build driver | Same `client/build.mjs` → same SDK `buildClient()`, invoked with the two environment variables the driver itself uses: `HATCH_SPACES_BUILD_DRIVER=1` and `HATCH_SPACE_CLIENT_PLATFORM_VERSION=33` (33 = the original's `platformVersion`, so the bundle compiles in the same readable-error behaviour). Set in the `build:client` script in `package.json`. |

## Identity (the one deliberate rule change)

The original knows two identities: a Muse-verified viewer (the owner
opens the Space as its owner; stakeholders on the public link are keyed
by their share token), and, without a viewer, a server-issued
respondent credential stored in the browser's localStorage.

The clone has no Muse accounts, so:

- Every request is keyed by the **respondent credential** — the same
  server-issued id (`issueRespondentCredential`) the original issues,
  stored in localStorage by the unchanged client and presented as the
  `respondentId` argument, exactly as the original's no-viewer path
  works. The server mirrors it into an HttpOnly cookie
  (`sync-vote-respondent`) so the two argument-less actions
  (`setSectionOpen`, `getOwnerOverview`) can also identify the caller.
- The credential is presented to `actions.ts` as a synthetic local
  viewer (`source: "local"`, `userId: <credential>`), so ballots are
  keyed `u:<credential>` — the same key shape the original produces for
  a verified viewer.
- **The organiser is the first registered respondent.** Their requests
  carry `viewer.isOwner = true`; everyone else's `false`. This decides
  who sees the section toggles and the People overview, and matches the
  rule the earlier rebuild used.
- Consequence: the server accepts a presented credential as an identity
  without the original's "credential must already own a ballot"
  adoption check (that check lives in the no-viewer branch of
  `resolveRespondentKey`, which a viewer request never reaches — the
  same is true on the original's public link, where the share token
  plays this role).

## package.json differences

- `name`: `sync-vote-clone` (was the platform's internal package name).
- `@hatch/space-sdk`: `file:./vendor/space-sdk` (was a platform path).
- `lucide-react`: `0.469.0` from npm — the exact version inside the
  original's platform-local tarball (verified from the tarball's own
  package.json), so the bundled icons are identical.
- `bun-plugin-tailwind` added to dependencies (it is the vendored SDK's
  own dependency, needed by its client build; the platform supplied it
  transitively).
- Scripts: `build` builds the client; `start` runs
  `server/index.ts`. The original's `build:server` (bundling actions
  for the platform worker) is gone — Bun runs the TypeScript server
  directly. `typecheck` is unchanged and passes.

## Not carried over

- The original's live data (its `app.db`): the clone starts empty —
  no respondents, no votes, gateway at the launch state (Direction and
  Audiences open, the other four sections locked).
- Cross-client live invalidation (see table above).
- Anything under `ts-spaces/` was only read, never modified.
