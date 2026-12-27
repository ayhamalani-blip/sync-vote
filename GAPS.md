# GAPS — recovery notes and deliberate differences

## Catalogue recovery
- The Space's published `getresults` action returns only aggregates
  (counts per card id), not card wording. The full bilingual catalogue
  (159 static cards, 6 areas, 46 items, all options, matrix rows/columns,
  gate options, gate-skip rules) was recovered exactly from the app's
  catalogue definition and cross-checked against `getresults` (the set of
  card ids and per-card option-slot counts match: e.g. card 193 has 4
  option slots, ranking cards expose 3- and 17-item rank grids, card 59
  is the only matrix card). **No card wording had to be invented.**
- Card ids run 1–194 but are sparse: 159 cards exist. (194 is the highest
  id — the meetup-areas foundation card — not a card count.)
- `getsuggestedcards` on the live Space returned zero rows, so there were
  no stakeholder-suggested cards to migrate. The suggest flow itself is
  implemented identically (gate card, proposer's registered name, live at
  once, waits inside locked sections).
- Gateway state seeded from the live Space at extraction time
  (2026-12-27 evening): Direction, Audiences **and Program ideas** open;
  Marketing & Communication, Operation, Next steps locked. (The original
  launch state was Direction + Audiences only; Program had since been
  opened by the organiser.)

## Deliberate simplifications vs the hosted Space
1. **Organiser identity.** The Space knows the organiser from the Muse
   viewer identity. The standalone has no accounts, so the **first
   registered respondent** becomes the organiser (section toggles +
   owner overview). Everyone else is a regular stakeholder.
2. **Votes are not migrated.** The standalone starts empty (the task was
   a code copy with its own database). The live Space had exactly 1 voter
   with answers on ~25 cards at extraction time.
3. **People tab for non-organisers** shows only the total voter count;
   the per-person breakdown is organiser-only, as in the Space
   (`getowneroverview` is organiser-only there too).
4. **Storage** is a single JSON file (`data/db.json`) instead of SQLite —
   dependency-free, atomic write-through; fine at ~40 stakeholders.
5. Minor client differences: no swipe navigation (the Space removed it
   too, at Ayham's instruction — buttons only), no desktop three-column
   layout (mobile-first single column that also works on desktop), the
   per-card donut is shown as a stats block with donut + legend instead
   of the tap-to-expand strip.
6. `OPTION_VALUES` derived figures from the Space's Results (e.g. guest
   counts behind option indexes on cards 9/17/18/30) are not reproduced;
   those cards' Space-side values were partly stale (card 17's values
   predate its current 50/100/150 options).
