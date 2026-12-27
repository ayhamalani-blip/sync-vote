# SYNC Vote clone — GitHub upload manifest

Every file to upload to the `sync-vote` repo, grouped by target folder.
Sizes in bytes.

**Totals: 55 files / 526,053 bytes, plus this manifest itself at the root
(56 files total).**

Excluded (never upload): `node_modules/`, `.bun-cache/`, `data/`,
`client/dist/`, `verification/`, and the git-ignored
`client/.tsbuildinfo.client` / `server/.tsbuildinfo.server` build
artifacts.

## root

| file | bytes |
|---|---|
| .gitignore | 99 |
| PORTING.md | 5,999 |
| README.md | 2,386 |
| UPLOAD-MANIFEST.md | (this file) |
| bun.lock | 23,653 |
| bunfig.toml | 497 |
| package.json | 792 |
| tsconfig.base.json | 635 |

## client

| file | bytes |
|---|---|
| build.mjs | 361 |
| index.html | 592 |
| tsconfig.json | 430 |

## client/src

| file | bytes |
|---|---|
| App.tsx | 151,835 |
| api.ts | 935 |
| globals.d.ts | 48 |
| main.tsx | 1,151 |
| theme.css | 1,150 |

## client/src/assets

| file | bytes |
|---|---|
| sync-logo.png | 17,837 |

## server

| file | bytes |
|---|---|
| index.ts | 9,824 |
| tsconfig.json | 343 |

## server/src

| file | bytes |
|---|---|
| actions.ts | 32,750 |
| catalog.ts | 100,689 |
| schema.ts | 4,374 |

## drizzle

| file | bytes |
|---|---|
| 0001_initial.sql | 265 |
| 0002_votes_table.sql | 539 |
| 0003_add_respondents_table.sql | 313 |
| 0004_add_note_title.sql | 46 |
| 0005_add_respondent_credentials_table.sql | 278 |
| 0006_add_selections_column_for_multi_choice.sql | 50 |
| 0007_add_matrix_column_for_pricing_matrix_card.sql | 46 |
| 0008_add_app_state_table_for_section_gateway.sql | 87 |
| 0009_add_suggested_cards_table.sql | 246 |

## drizzle/meta

| file | bytes |
|---|---|
| _journal.json | 1,443 |

## vendor/space-sdk

| file | bytes |
|---|---|
| README.md | 1,318 |
| package.json | 1,880 |
| styles.css | 10,932 |

## vendor/space-sdk/dist

| file | bytes |
|---|---|
| build.js | 7,549 |
| client.js | 33,904 |
| fields-plain-import.js | 471 |
| fields.js | 1,045 |
| index.js | 5,019 |
| input-limits-version.js | 360 |
| refresh.js | 14,034 |
| saved_product_lists.js | 4,095 |
| saved_products_action.js | 15,088 |
| server-contract.js | 4,743 |
| verticals.js | 19,068 |

## vendor/space-sdk/dist/client

| file | bytes |
|---|---|
| failure-notice.js | 2,424 |
| field-props.js | 3,877 |
| file-encoding.js | 1,874 |
| host-theme.js | 3,256 |
| one-screen.js | 2,619 |
| refresh-status.js | 2,445 |
| request-issues.js | 1,629 |
| safe-area.js | 2,069 |
| space-a11y.js | 19,342 |
| viewer.js | 7,319 |
