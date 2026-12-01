---
gsd_state_version: "1.0"
milestone: v9.0
milestone_name: Machine and work-order history
status: Shipped
last_updated: "2026-12-01T00:00:00.000Z"
last_activity: 2026-12-01
last_activity_desc: v6.0–v9.0 merged to main; sidebar toggle simplified; planning docs brought up to date
progress:
  total_phases: 1
  completed_phases: 1
  total_plans: 1
  completed_plans: 1
  percent: 100
current_phase: null
---

# Project State

## Project Reference

See: `.planning/PROJECT.md` (updated 2026-11-05)

**Core value:** A beginner can read the entire codebase in one sitting and add a field, a page or a maintenance schedule in minutes — while the database survives crashes, reboots and power cuts intact.
**Current focus:** v9.0 shipped and on `main`. Next milestone not yet chosen (candidate: audit trail).

## Current Position

Phase: none — between milestones
Last milestone: v9.0 Machine and work-order history (`.planning/milestones/v9.0-MACHINE-WORK-HISTORY.md`)
Status: v6.0–v9.0 shipped 2026-11-08 … 2026-11-10; fast-forwarded onto `main` 2026-12-01
Last activity: 2026-12-01 — sidebar toggle is a plain arrow beside the monogram and the sidebar always opens expanded (`15d121d`); planning docs updated

## Quick Tasks Completed

| Date | ID | Task | Commit |
|---|---|---|---|
| 2026-12-01 | 261201-iyc | Printed job adds stops-the-machine, work started, time open, stage line costs and subtotal, sign-off lines, printed on/by and paper-friendly media; one total; blank historical fields hidden; machine details moved into the header (`.planning/quick/261201-iyc-*`) | See git history |
| 2026-12-01 | 261201-isu | Print job is back in the work-order ⋯ menu and in the View updates dialog (also still in the history tabs and Additional reports) (`.planning/quick/261201-isu-*`) | See git history |
| 2026-12-01 | 261201-i6d | View updates: each stage is a compact clickable row (label, who, when, what it holds, preview); selecting it opens a Stage details dialog with the full text, parts and costs, photos and job report. A first in-place expand version was replaced at the owner's request (`.planning/quick/261201-i6d-*`) | See git history |
| 2026-12-01 | sidebar-arrow | Sidebar toggle is a plain chevron beside the monogram in both states; the sidebar always opens expanded (collapse is in-memory only, never saved) | `15d121d` |
| 2026-11-10 | v9.0 follow-up | Spare parts and Maintenance history tabs | `4c8409a` |
| 2026-11-10 | v9.0 | Machine and work-order history tabs; Reports folded into them | `ade64f4` |
| 2026-11-10 | sidebar compact | Narrower expanded sidebar; toggle kept beside the brand | `084aed3`, `e4d5d68`, `27f0448` |
| 2026-11-10 | sidebar-brand-dashboard | Brand opens the dashboard; Dashboard nav entry removed (`quick/sidebar-brand-dashboard.md`) | `745b7b3`, `14d7b14` |
| 2026-11-10 | sidebar-settings-navigation | Admin pages moved into Settings; Reports last (`quick/sidebar-settings-navigation.md`) | `66ed2d3` |
| 2026-11-10 | v8.0 | Combined Maintenance list and History-in-Machines navigation | `ee58ac1` |
| 2026-11-09 | v7.0 | Reports hub and spare-part attachments | `5104ebb` |
| 2026-11-08 | v6.0 | Work-order timeline and running-only closure | `30d1567` |
| 2026-11-05 | machine-history-timeline | Added machine action icons, numbered clickable history and sortable work-order activity timestamps | See git history |
| 2026-11-05 | debug-close-disabled | Disabled the close action while out of service; hover and keyboard focus explain why | See git history |
| 2026-11-05 | close-status-switch | Replaced the close-state dropdown with the stage switch, initialized from current state; preserved running-only closure | See git history |
| 2026-11-05 | debug-sidebar-icon | Replaced the visible collapse row with an accessible icon-only panel control in the sidebar header | See git history |
| 2026-11-05 | sidebar-toggle-top | Moved collapse/expand above navigation, preserved keyboard and preference, and kept short-screen navigation scrollable | See git history |
| 2026-11-05 | machine-status-theme | Aligned the machine-status control with the time field and muted form palette while retaining the red/green switch | See git history |
| 2026-11-05 | stage-parts-table | Clear chevrons and pencil/plus/minus icons; tabular stage parts merge matching part-and-price quantities with transactional stock and exact-cost tests | See git history |
| 2026-11-05 | update-form-design | Simplified the update dialog with a compact history, clear machine state, optional part/photo disclosures and a non-overlapping action bar; 637 smoke checks and desktop/mobile Chromium flows passed | See git history |
| 2026-11-05 | debug-stage-costs | Update live machine and work-order hours, record optional staged parts at actual cost, and report running state | See git history |
| 2026-11-05 | debug-empty-updates | Show the known empty history on a new ticket and distinguish a stale server from a truly empty list | See git history |
| 2026-11-05 | debug-assignee-picker | Show and preselect assignees when starting, and independently load/retry people and history | See git history |
| 2026-11-05 | 261105-est | Work-order stages with time logs and photos; final labour hours at closure | See git history |
| 2026-11-05 | 261105-ers | Unblock the work-order machine picker, add retry and empty-state feedback, and verify selection in Chromium | See git history |
| 2026-11-05 | 261105-err | Require a problem, allow optional assignment at creation, and ask for an assignee before starting an unassigned work order | See git history |
| 2026-11-05 | 261105-kkb | Record failed sign-ins instead of blocking them; amended the record to match | `dd6b44e`, `23bf79f` |
| 2026-11-06 | v3.0 ph14 | The record: machine history and a closed-work log with a date range | `c05a782` |
| 2026-11-06 | v3.0 ph15 | Find it: search composed with every filter, and exports built from the same filter | `aef8583` |
| 2026-11-06 | 261106-srv | Sidebar icons for History and Report; `starter/` renamed `app/`; `server.js` 814 → 116 with routes/ | `abb82d9`, `641059d` |
| 2026-11-07 | 261106-erg | `.field { display: flex }` beat the `hidden` attribute, so the work-order editor drew two Owner controls; a `[hidden]` rule with `!important` fixes it | `dd2f96d` |
| 2026-11-07 | 261106-erq | "Users" is "Admins & Technicians" in the menu and the heading; creating one is "New account" / "Create account", matching the filter's "All accounts". The 404 now says "That account no longer exists". The table, the `/api/users` routes and the role values are untouched | `6673448` |
| 2026-11-07 | 261106-erp | Every list has a named filter: spare parts (all / low / out, plus a search) replaces its checkbox, maintenance (all / due within 7 / overdue) and users (all / active / disabled / admins) get one. `partsFilter` no longer drops the search when `low` is set, and `out` is its own answer. The parts screen moved to `public/parts.js` when app.js crossed 600 lines | `df570d9` |
| 2026-11-07 | 261106-erk | Every table sorts and every row action is behind three dots: `public/tables.js` holds the heading click, the arrow, `aria-sort` and the menu markup/placement for all nine tables — 47 sortable headings, six menus. Priority and status sort by rank, not alphabet. Ordering state survives a redraw; no draw function fetches. Found on the way: Mark done on Due soon read a date picker that only exists on the Maintenance screen | `31e1ff5` + `7ca74ad` |
| 2026-11-07 | 261106-erj | Editing a spare part opens `#part-edit` with the whole record — including the **supplier**, which the row editor never had and the create form always asked for — and one Save writes all of it, clearing what was emptied. The row is a row again; `editingPart`/`cancelPart` are gone | `ba5a10f` |
| 2026-11-07 | 261106-eri | The machine table sorts: six headings are buttons (asc, then desc), an arrow in a fixed slot says which way, `aria-sort` says it out loud, and the redraw is from memory — no request. Ordering lives in `public/sort.js` so the suite runs it on rows: numeric barcodes, blanks last either way, ties kept, input untouched | `9bc7ab3` |
| 2026-11-07 | 261106-erh | "Owner" is "Assigned to" in three table headers, the editor and both export columns; the API keys (`assigned_to`, `assignee_name`, csv `owner`) are untouched. Debug found the export check compared the file to a second hard-coded string — it now reads the page | `4ff70f6` |
| 2026-11-07 | 261106-erg·2 | Follow-up: the second Owner control is gone entirely — one field, a choice for an admin, a disabled truth with an explanation for a technician | `51d54c9` |
| 2026-11-07 | 261106-erf | Editing a work order opens `#work-edit`: problem, owner, priority, hours, reported by, notes, stops-the-machine and the photograph, one Save; the inline row editor is gone, and a technician cannot unassign a job by saving an owner select they never saw | `fb68977` |
| 2026-11-07 | 261106-ere | The ticket says whether it stops the machine (`stops_machine`, asked on the report form); down no longer follows priority or in-progress. Every work order gets a serialized `WO-YYYY-NNNN` number, unique, never renumbered, backfilled on upgrade, in both exports | `fd0ad4c` |
| 2026-11-06 | 261106-erd | New machine dialog asks for manufacturer, notes and a photograph too — it asks for exactly what Edit asks for, compared by rendered label | `8b31ed9` |
| 2026-11-06 | 261106-erc | Work order carries notes, who reported it and a photo of the fault (`1ee67af`); closing asks what was done, hours, who checked it and which parts, and the server refuses a close without an account (`8473f68`); work screen split into `public/work.js` | `8473f68` |
| 2026-11-06 | 261106-erb | Machines list opens on All machines (was In service); retired rows dimmed, not hidden; fallback view is everything | `ecb54e5` |
| 2026-11-06 | 261106-era | Barcode example is 101220054, and both machine dialogs now label the field "Barcode" | `d263281` |
| 2026-11-06 | 261106-eqz | Tests for what nothing asked: sign-out revocation (captured cookie), history.csv, LIKE/date edge cases, and three meta-checks that notice an untested endpoint, a nameless dialog or a blank button | `3bc3fd5` |
| 2026-11-06 | 261106-eqx | Machine row actions behind three dots; red delete that counts what it destroys and demands the sentence "delete machine <name>"; menu escapes the table's overflow; history dialog reads the name column | `7b9d64c` |
| 2026-11-06 | 261106-eqw | Machines table: photo, category and location get columns and headings; empty row's span derived from the header | `a8e97f6` |
| 2026-11-06 | 261106-eqv | Machines filter by view — in service / down / retired / all — instead of a show-retired checkbox; `?status=` now filters the derived state | `2376216` |
| 2026-11-06 | 261106-equ | No maintenance for retired machines: Due soon, the Maintenance screen and the dashboard card all ask for machines in service; schedules are parked, not deleted | `138b085` |
| 2026-11-06 | 261106-eqt | Retired machines leave the everyday list (Show retired toggle) and the report-a-job / add-maintenance dropdowns; dropdowns no longer follow the search box; empty state names the toggle | `d82c557`, `02cfa18` |
| 2026-11-06 | 261106-eqs | Machine state is derived from the work orders (one module, one answer), editing machines and photographs is admin-only, photographs are files beside the database; stylesheet split out of `index.html` | `0fd5d13` |
| 2026-11-06 | 261106-eqp | Machines can be corrected: edit dialog for every field, `down` reachable, manufacturer writable, empty name refused | `13d3854` |
| 2026-11-06 | 261106-dsh | Dashboard graphs: jobs closed and monthly cost, six months, hand-drawn SVG | `91b45df` |
| 2026-11-06 | review | Code review: disabled sessions were still live; backup filename collision; role spelling | `641059d`, `.planning/milestones/CODE-REVIEW-2026-11-06.md` |
| 2026-11-06 | v3.0 ph16 | What it cost: labour hours, a configured rate, cost per job, and a monthly report | `b1f0e12` |
| 2026-11-05 | 261105-rst | Stop the password lockout: keep the first password, keep sessions across a restart, keep `maintain.db` copyable, move data out of the app folder | `1d3bf71` |

## Evidence log

| Date | What was verified | How |
|---|---|---|
| 2026-11-05 | `node:sqlite` on Node 22.22: WAL, FK, CHECK, `VACUUM INTO` | direct `node -e` probes |
| 2026-11-05 | Five restarts do not re-seed; `secret.txt` and `maintain.db` keep CreationTime and SHA256; a `.db` copy alone was empty (4,096 B vs 78,312 B of `-wal`) | an evidence-collection agent on the owner's Windows machine, prompt in `.planning/milestones/v2.0-LOCAL-AGENT-PROMPT.md` |
| 2026-11-05 | Six mutations of the persistence fixes each failed their assertion | `scripts/smoke-test.js`, 203 checks |
| 2026-12-01 | 709/709 smoke checks; offline audit OFFLINE-SAFE; media and reports/attachments suites pass | Windows 11, Node v26.3.0, this session |
| 2026-11-05 | 45/45 smoke checks pass | `node app/scripts/smoke-test.js` |
| 2026-11-05 | Offline-safe: no external URL, no deps, no native modules | `node app/scripts/audit-offline.js` → `OFFLINE-SAFE` |
| 2026-11-05 | Data survives `SIGKILL` (machines, work orders, schedules) | smoke test, kill -9 then restart |
| 2026-11-05 | Reads do not write: DB mtime unchanged across 5 GETs | smoke test assertion |
| 2026-11-05 | GSD progress reads 100% (6 plans, 6 summaries) | `gsd-tools progress` |
| 2026-11-05 | Windows 11 / Node v26.3.0: all 5 Phase 6 UAT scenarios pass | local agent, `.planning/milestones/v1.0-WINDOWS-UAT-FINDINGS.md` |
| 2026-11-05 | Smoke test passes with `PATH=/nonexistent` (no `grep`, no `true`) | 47 passed, 0 failed |
| 2026-11-05 | Offline audit OFFLINE-SAFE with empty PATH | `audit-offline.js` |

## Bugs found and fixed during execution

| # | Bug | How it was caught | Fix |
|---|---|---|---|
| 1 | Every `GET` was unauthenticated — the guard only ran for non-GET | smoke test asserting 401 on unauthenticated read | `route(fn, opts)` + `opts.public` |
| 2 | `Object.assign(route(...))` tagged the inner handler, not the wrapper | login itself returned 401 | gave `route` a second parameter instead |
| 3 | Over-consumption surfaced `UNIQUE constraint failed` instead of a stock error | smoke test on duplicate part usage | explicit stock check + `ON CONFLICT DO UPDATE` |
| 4 | DB errors leaked raw SQL text to the user | manual probe of a bogus FK | message mapping for FK / CHECK / UNIQUE |
| 5 | `users` had no `created_at` column; user list returned 400 | smoke test on `GET /api/users` | added column + `ensureColumn` |
| 6 | Admin could disable its own account, locking the install | smoke test on `PUT /api/users/1` | `Number(id)` compare + accept `false`/`0`/`'0'` |
| 7 | Email regex rejected `tech@local`, breaking offline shops | smoke test creating a technician | permissive `local@host` rule |
| 8 | Offline audit false-positive on `http://${req.headers.host}` | first audit run | exclude template expressions (URL parsing, not a socket) |
| 9 | `smoke-test.js` shelled out to `grep ... \|\| true` — neither exists in `cmd.exe`; 44/45 then crash | Windows UAT (local agent) | pure-JavaScript file scan; added an explicit CDN/font assertion |
| 10 | Deleting the temp DB right after `SIGKILL` can throw `EBUSY` on Windows | Windows UAT follow-up | wait for the child's `exit` event, then retry deletes for 3 s |
| 11 | `GET /api/users` had no role check — a technician could read the whole staff list (names, emails, roles) | post-ship click-through of the running app | added the same `role !== 'admin'` guard `POST`/`PUT` already had, plus a smoke assertion for the read |

## Decisions made during execution

| Date | Decision | Why |
|---|---|---|
| 2026-11-05 | Sessions in memory, not the database | simplest correct option; restart signs everyone out, documented as a limitation |
| 2026-11-06 | ~~Sessions in memory~~ reversed: sessions are rows in the `sessions` table | the memory store made every restart look like "the password changed again"; see quick task `261105-rst` |
| 2026-11-06 | Data folder moves to `%LOCALAPPDATA%\MachineMaintenance` | it was inside the git working tree (gitignored) and on a Parallels shared folder, where SQLite does not support WAL |
| 2026-11-05 | No public registration route at all | the reviewed repo's worst hole (REQ-03) |
| 2026-11-05 | `ensureColumn()` kept as the migration mechanism | proven pattern from the reviewed repo; one line per added field |
| 2026-11-05 | `.claude/` gitignored, `.planning/` committed | 16 MB of reinstallable tooling vs. the durable record |
| 2026-11-05 | Phase 6 held at `human_needed` | a `.bat` cannot be executed in a Linux sandbox; refusing to claim it works is the point |

## Open items

| Item | Type | Where |
|---|---|---|
| The persistence fix (`261105-rst`) — verified on Windows 11 / Node 26.3 on 2026-12-01 by the smoke suite's kill -9 restart, session and lone-copy checks; the verify prompt was retired | Resolved | `scripts/smoke-test.js` |
| | `node:sqlite` is experimental in Node 22 (worked on Node 26.3.0) | Risk | re-verify on Node upgrade |
| Concurrent edits are last-write-wins | Limitation | documented in `app/README.md` |

## Blockers

None. v9.0 shipped and on `main`.

## Deferred Items (from the v1.0 close — all resolved)

Both items below were acknowledged at the earlier close attempt and have since been
**resolved** by the Windows UAT, not carried forward. `audit-open` now reports all clear
with zero suppressed items.

Per GSD's `audit-open acknowledge` writer, recorded for disclosure:

| # | Category | Item | Why deferred | Where it is verified next |
|---|---|---|---|---|
| 1 | uat_gaps | `MM-06-UAT.md` — 5 pending scenarios | A `.bat` needs `cmd.exe`; this build environment is Linux | Manual run on a Windows PC, checklist already written |
| 2 | verification_gaps | `MM-06-VERIFICATION.md` — `human_needed` | Same cause: one truth (`start.bat` launches) cannot be exercised here | Same UAT |

Suppression is self-invalidating: editing the UAT or re-running verification resurfaces both.
Nothing else in the milestone was deferred.

## Operator Next Steps

- Start the next milestone with /gsd-new-milestone (candidate: audit trail — see `PROJECT.md`)
