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

## Revision (owner feedback, same day)
"Not what I had in mind: the labels should be clickable and open another dialog with everything —
the attached report, the pictures and everything else. The compact rows should be the default."

1. Timeline rows: each stage is one `<button class="stage-open">` (whole row clickable) with label,
   Latest badge, date · author · hours · contents, one-line preview. No expanding, no Show all.
2. New `#stage-detail` dialog (index.html): facts (recorded, by, time, machine, edited by), full text,
   parts table with unit/line cost and total, photos (open the existing large preview), job report
   download, Edit this stage (admin, latest only) and Close.
3. Lifecycle: refresh the open dialog after the timeline reloads; close it when another job opens
   or the updates dialog closes.
4. Tests in work-ui-test.js; visual check at desktop and narrow widths.
