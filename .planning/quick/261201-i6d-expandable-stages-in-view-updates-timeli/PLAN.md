---
quick_id: 261201-i6d
date: 2026-12-01
---

# Expandable stages in the View updates timeline

## Problem (owner's words)
"When I'm viewing the work order updates [Work orders → ⋯ → View updates] I can only see the
Stage 1 label. I can't see the full report I filled out. The label is fine because if everything
is shown it becomes too big, but there should be an option to view the full thing."

Verified read-only: the stage text is stored (e.g. WO #3 stage 1 "Checked b y steam master
technician") and `GET /api/work-orders/:id/updates` returns it; the timeline markup is in
`public/work-updates.js` `timeline()`.

## Plan
1. `public/work-updates.js` `timeline()`: each stage becomes a `<details class="update-entry stage-entry">`.
   - Summary (always visible): "Stage N", Latest badge, date · author · hours, and a one-line
     preview of the stage text.
   - Body (on expand): full text, machine state, parts, photos, attached job report, and — for
     an admin on the latest stage — the edit button (kept out of `<summary>`, where a button
     would also toggle the row).
   - A "Show all / Hide all" button above the stages when there is more than one.
2. Problem report and closure entries stay fully visible (they are short).
3. Styles in `public/stage-experience.css`: summary row, chevron, one-line ellipsis preview.
4. Tests: extend `scripts/work-ui-test.js` (stage rows are `<details>`, full text inside,
   preview present, edit button outside summary, show-all toggles every row); keep all suites green.
5. Commit.
