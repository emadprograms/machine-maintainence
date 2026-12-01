---
quick_id: 261201-isu
date: 2026-12-01
---

# Print job in the work-order menu and the View updates dialog

Owner: "Where did the print job go? ... I think it should be both places."

Printing a job left the work-order ⋯ menu on 2026-11-09 (v7.0, `5104ebb`, then an owner decision)
and has lived only in Work order history and Additional reports since v9.0. Bring it back to:

1. The ⋯ menu on open work orders, right after View updates (`public/work.js`, print icon).
2. A *Print job* button in the View updates dialog footer (`#wa-print`, `public/index.html`).
3. Both call one `printWorkJob(id)` in `public/work-updates.js` that opens `/print-job.html?id=…`
   in a new tab, explaining a blocked pop-up. The history-tab buttons and Additional reports stay.
4. Replace the two tests that required Print job to be absent; README; commit.
