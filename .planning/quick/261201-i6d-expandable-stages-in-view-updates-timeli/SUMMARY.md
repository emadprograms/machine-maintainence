---
quick_id: 261201-i6d
status: complete
date: 2026-12-01
---

# Expandable stages in the View updates timeline — summary

## Delivered
- `public/work-updates.js`: every stage in the timeline is a `<details>` row. The row shows
  Stage N, the Latest badge, date · author · hours · what the stage holds (parts, photos, job
  report) and a one-line preview of the text. Opening it shows the full text, machine state,
  edit note, parts, photos and the job-report link. The admin's edit button moved into the
  opened body, so it no longer sits inside the clickable row.
- "Show all stages in full" / "Collapse all stages" button above the stages when there are two
  or more (`toggleAllStages`, exposed on `window`).
- The problem report and closure entries are unchanged (always fully visible).
- `public/stage-experience.css`: row, chevron, ellipsis preview, body and button styles;
  reduced-motion respected.
- `app/README.md`: the View updates paragraph describes the rows and Show all.

## Verification
- `scripts/work-ui-test.js` gains checks: stages are expandable rows, the preview and the full
  text are present in the right places, parts/photo counts appear in the row, the edit button is
  outside the summary, and Show all opens then closes every stage with the right label and
  `aria-expanded`. With the previous `work-updates.js` restored, the first new check fails.
- Smoke suite: 710 passed, 0 failed.
- Not visually checked in a browser in this session (headless Edge hung); the owner checks it live.

## Note
The owner reported seeing only the "Stage 1" label. The stage text was confirmed stored and
returned by the API, and the previous markup rendered it; the exact visual cause was not
reproduced. The new layout makes the full text an explicit, always-available expansion.
