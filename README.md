# SYNC Vote — standalone clone

A self-contained copy of the SYNC 2027 stakeholder voting app (the
Muse Space `sync-vote`), ported to run anywhere Bun runs — no Muse
platform involved. The client and the action handlers are the original
app's code, byte for byte; only the platform layer underneath was
replaced. See [PORTING.md](./PORTING.md) for exactly what changed and
why.

## Run locally

```sh
bun install
bun run build     # builds the client into client/dist
bun run start     # serves the app + API on $PORT (default 3000)
```

Open http://localhost:3000. Data is stored in `data/app.db` (SQLite,
created on first start; the original drizzle migrations are applied
automatically).

**Organiser:** the *first* person to register (name + email on the
onboarding screen) becomes the organiser — they alone see the
section open/lock toggles and the People overview. Use a fresh
browser/profile for the organiser, because identity lives in that
browser's localStorage.

## Deploy on Railway

1. Push this repo to GitHub and create a Railway project from it
   (Railway detects `bun.lock` / `packageManager: bun` and uses Bun).
2. Build command: `bun run build` (nixpacks runs the package.json
   `build` script automatically).
3. Start command: `bun run start` (also the package.json default).
   Railway sets `PORT`; the server binds it automatically.
4. **Attach a volume** mounted at the app's `data/` directory
   (service → Settings → Volumes, mount path `/app/data` — or set the
   `DATA_DIR` environment variable to the mount path). Without a
   volume, votes live on the ephemeral container filesystem and are
   lost on redeploy.
5. Add a public domain (service → Settings → Networking) and share
   the link. Stakeholders need no account — just the link.

Every push to the connected branch redeploys; the database on the
volume is untouched by deploys.

## Layout

```
client/            the original React client, verbatim (src/, build.mjs)
server/src/        the original actions, catalog and schema, verbatim
server/index.ts    the standalone runtime (new — see PORTING.md)
drizzle/           the original SQL migrations, applied on first start
vendor/space-sdk/  the platform SDK build the original runs against,
                   vendored so the client code is untouched
data/              SQLite database (created at runtime; git-ignored)
```
