---
quick_id: 261201-isu
status: complete
date: 2026-12-01
---

# Print job in the work-order menu and the View updates dialog — summary

## Delivered
- `printWorkJob(id)` in `public/work-updates.js` (exposed on `window`): opens the existing print page
  for the job in a new tab; with no id it prints the job open in the updates dialog; a blocked
  pop-up shows "Allow pop-ups to print this job."
- Work-order ⋯ menu: *Print job* with the print icon, right after *View updates*.
- View updates dialog: *Print job* button beside Close/Cancel.
- Unchanged: *Print job* in both history tabs and **Work order history → Additional reports**.
- `app/README.md` lists all four places.

## Verification
- `scripts/work-ui-test.js`: menu order View updates, Print job, Add update, Close job with four
  icons; `printWorkJob(42)` and the dialog's `printWorkJob()` open `/print-job.html?id=42` in a new
  tab; a blocked pop-up is explained. Fails with the previous `work.js` or `work-updates.js`.
- `scripts/smoke-test.js`: the old "printing is not in the row menu" check now requires the menu
  item, the dialog button and the shared print page.
- Smoke suite: 710 passed, 0 failed. Visual check of the dialog footer at desktop and ~510px.
