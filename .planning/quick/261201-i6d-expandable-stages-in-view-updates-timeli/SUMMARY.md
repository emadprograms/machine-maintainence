---
quick_id: 261201-i6d
status: complete
date: 2026-12-01
---

# Expandable stages in the View updates timeline — summary

## Delivered (final, after the owner's revision)
- `public/work-updates.js`: each stage in the timeline is a compact row rendered as one button
  (`openStageDetail(id)`): Stage N, Latest badge, date · author · hours · what it holds (parts,
  photos, job report) and a one-line preview.
- New **Stage details** dialog (`#stage-detail` in `index.html`): recorded / by / time spent / machine
  state / last edited by, the full text, a parts table (qty, unit cost, line cost, total), photos
  and videos (thumbnails open the existing large preview on top), the job report as a download
  link, and *Edit this stage* for an admin on the latest stage (closes the dialog and opens the
  existing correction). It refreshes when the timeline reloads and closes when another job opens
  or the updates dialog closes.
- The first version of this task (stages expanding in place, *Show all stages in full*) was
  replaced the same day; nothing of it remains.
- Styles in `public/stage-experience.css`; `app/README.md` updated.

## Verification
- `scripts/work-ui-test.js`: rows are buttons calling `openStageDetail(id)`; photos, report and the
  edit action are not in the timeline; the dialog shows title, job line, full text, parts with line
  and total cost, machine state, photo previews and the report link; older stages and technicians
  get no edit action; an unknown id changes nothing; Edit steps out into the correction; a dialog
  left open is closed when another job loads. Both earlier versions of `work-updates.js` fail it.
- Smoke suite: 710 passed, 0 failed (the new dialog follows the "every dialog has a Close button" rule).
- Visual check in headless Edge with sample data at desktop and about 510px wide: rows, dialog,
  parts table and actions fit (headless Edge cannot go narrower than about 500px).

## Note
The owner reported seeing only the "Stage 1" label. The stage text was confirmed stored and
returned by the API, and the previous markup rendered it; the exact visual cause was not
reproduced. The new layout makes the full text an explicit, always-available expansion.
