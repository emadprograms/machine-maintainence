---
quick_id: 261201-iyc
status: complete
date: 2026-12-01
---

# Print job report additions — summary

## Delivered
- `routes/job-print.js`: the snapshot carries `printed_at` (server time) and `printed_by` (signed-in name).
- `public/print-job.js`: Stops the machine; Work started (or "Not started"); Time open / Open so far
  via an exported `duration()`; per-stage line cost and "Stage parts cost"; Total cost (parts only)
  once; Checked by and Closing note only when present; Sign-off section (Technician, Supervisor
  (checked by): Name, Signature, Date); "Printed … by … · Times are in …"; videos, fault video and
  job report rendered with a print-only "(view it in the app)" and a screen-only link.
- `public/print-job.css`: subtotal rows, sign-off lines, printed note, `.screen-only` / `.print-only`.
- `app/README.md` describes the printed contents.

## Verification
- `scripts/print-ui-test.js`: every addition, the paper/screen variants, the removed duplicate and
  blank fields, "Open so far" for an open job, and `duration()` edge cases. Fails on the old page.
- `scripts/smoke-test.js`: the print snapshot has a current `printed_at`, `printed_by` equal to the
  signed-in user and `stops_machine`. Fails with the old route. Smoke: 711 passed, 0 failed.
- Rendered the real page with sample data: screen screenshot and Edge print-to-PDF (2 pages) both
  checked by eye.

## Follow-up: machine details in the header (owner request, same day)
- The print header now carries the machine's barcode, model, serial number, manufacturer,
  category and location under the job number and machine name ("—" when blank); the separate
  Machine details section was removed so they print once. Two columns on narrow screens; a
  bordered strip on paper.
- `scripts/print-ui-test.js` checks each header field and that the section is gone; fails on the
  previous page. Smoke 711/0. Checked on screen (desktop, ~510px) and as print-to-PDF.

## Follow-up: open jobs
- Closed reads "Not yet, job still open" for an unfinished job instead of "Not recorded"; a completed job keeps its closing time. Covered in print-ui-test.js (fails on the previous page). Smoke 711/0.
