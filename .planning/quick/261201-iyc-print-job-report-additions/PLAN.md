---
quick_id: 261201-iyc
date: 2026-12-01
---

# Print job report additions

Owner reviewed the print page with me and asked to add all nine recommendations:

1. Stops the machine (Yes/No) — stored on the work order, never printed.
2. Work started — the first stage's time.
3. Time open — report → closure, or "Open so far" up to the moment printed.
4. Per-stage parts: line cost column and a stage subtotal.
5. Sign-off: Technician and Supervisor (checked by), each with Name / Signature / Date lines.
6. "Printed <time> by <name>" — stamped by the server on the snapshot (`routes/job-print.js`).
7. Videos and the attached job report: named on paper with "(view it in the app)"; links stay on screen.
8. One total (Total cost (parts only)) instead of identical Parts cost and Total cost.
9. Hide Checked by and the closing note when blank (historical fields).

Not possible without a schema change: who closed the job (only when is stored).
