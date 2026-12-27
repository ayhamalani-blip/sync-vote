# SYNC Vote — standalone

A self-hosted copy of Ayham's SYNC 2027 stakeholder voting app (originally a
Muse Space, slug `sync-vote`). Same catalogue (159 cards in 6 sections),
same forms (single choice, multiple choice, ranking with 50/35/15 point
weights, typed number, free text, pricing matrix, and gate cards rated
Must have / Nice to have / Not needed), bilingual Arabic/English with RTL,
per-section organiser lock toggles, and the stakeholder "Suggest a card"
flow. This copy has its **own separate database** — votes cast here do not
mix with the Muse Space's votes.

## Run locally

```bash
npm start          # or: node server.js
# open http://localhost:3000
```

No dependencies to install (plain Node.js ≥ 18, `node:http` only), no
environment secrets. The server listens on `process.env.PORT || 3000`.
Data persists in `./data/db.json` (created on first write).

The **first person to register** (name + email onboarding) becomes the
organiser: only the organiser sees the per-section open/lock toggles in
the Me tab and the full People overview.

## Deploy on Railway

1. Push this folder to a GitHub repo.
2. In Railway: **New Project → Deploy from GitHub repo**, pick the repo.
3. Railway auto-detects Node.js, runs `npm start`, and sets `PORT`
   automatically — no build command or variables needed.
4. Add a public domain under the service's **Settings → Networking**
   (Railway's generated `*.up.railway.app` domain, or your own custom
   domain).
5. Persistence: attach a **Volume** mounted at the app's `data`
   directory (e.g. `/app/data`) so `db.json` survives redeploys. Without
   a volume, data resets when the container is replaced.

## Layout

- `server.js` — HTTP server + JSON API (`POST /api/<action>`) mirroring the
  Space's actions: `castvote`, `getresults`, `getmyballot`,
  `getmyprofile`, `registerprofile`, `setnote`, `suggestcard`,
  `getsuggestedcards`, `getgateway`, `setsectionopen`,
  `getowneroverview`, `issuerespondentcredential`, plus `getcatalog`.
- `catalog.json` — the full extracted catalogue: 6 areas, 46 items,
  159 cards with bilingual wording, options, matrix rows/columns, gate
  skips and the suggested-card base id.
- `public/` — the mobile-first client (dashboard, vote, results, Me,
  People; Arabic/English toggle).
- `data/` — runtime data (`db.json`), created automatically.
- `GAPS.md` — anything that could not be recovered exactly, and the
  deliberate simplifications versus the hosted Space.
