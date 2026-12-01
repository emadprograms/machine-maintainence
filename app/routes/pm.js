// Recurring preventive maintenance. The reviewed application faked this with a
// generated calendar; here a schedule is a row, and due-ness is arithmetic.

import { send, readBody, route, id, day } from '../http.js';
import { all, get, run, transaction } from '../db.js';
import { parseDay } from '../dates.js';
import { IN_SERVICE_SQL } from '../status.js';
import { timeZone } from '../settings.js';
import { todayInZone } from '../public/time-zone.js';

export default {
  // ---- preventive maintenance  (the feature the reviewed repo lacks)
  // `?service=active` leaves out schedules belonging to retired machines, so a
  // workshop that has scrapped a press stops being told to grease it. No parameter
  // still returns everything: the schedule is not deleted, only not offered.
  'GET /api/pm': route(async (req, res) => {
    const only = req.query.service === 'active' ? `WHERE ${IN_SERVICE_SQL}` : '';
    send(res, 200, all(`
      SELECT p.*, e.name AS equipment_name,
             CAST(julianday(p.next_due) - julianday(?) AS INTEGER) AS days_left
      FROM pm_schedule p JOIN equipment e ON e.id = p.equipment_id
      ${only}
      ORDER BY p.next_due`, todayInZone(timeZone())));
  }),

  // "Due soon": due within N days, or already overdue.

  'GET /api/pm/due': route(async (req, res) => {
    // No value means a week. 0 is a real answer — due today or overdue — and
    // `Number(days) || 7` used to turn it into seven.
    const raw = req.query.days;
    const days = raw === undefined || raw === '' ? 7 : Number(raw);
    if (!Number.isInteger(days) || days < 0 || days > 3650) {
      return send(res, 400, { error: 'Days must be a whole number from 0 to 3650' });
    }
    const inService = req.query.service === 'active' ? `AND ${IN_SERVICE_SQL}` : '';
    const today = todayInZone(timeZone());
    send(res, 200, all(`
      SELECT p.*, e.name AS equipment_name,
             CAST(julianday(p.next_due) - julianday(?) AS INTEGER) AS days_left
      FROM pm_schedule p JOIN equipment e ON e.id = p.equipment_id
      WHERE julianday(p.next_due) <= julianday(?, '+' || ? || ' days') ${inService}
      ORDER BY p.next_due`, today, today, days));
  }),

  'POST /api/pm': route(async (req, res) => {
    const b = await readBody(req);
    const interval = Number(b?.interval_days);
    if (!b?.equipment_id || !b?.task?.trim() || !(interval > 0)) {
      return send(res, 400, { error: 'Machine, task and a positive interval are required' });
    }
    // Whole days only: SQLite's date(x, '+0.5 days') stays on the same day, so a
    // fractional interval never moved the due date and the task was due for ever.
    if (!Number.isInteger(interval) || interval > 3650) {
      return send(res, 400, { error: 'The interval must be a whole number of days, up to 3650' });
    }
    const due = b.next_due || get("SELECT date(?, '+' || ? || ' days') AS day", todayInZone(timeZone()), interval).day;
    const r = transaction(() => {
      const last = day(b.last_done);
      const result = run('INSERT INTO pm_schedule (equipment_id, task, interval_days, last_done, next_due) '
        + 'VALUES (?,?,?,?,?)', id(b.equipment_id), b.task.trim(), interval, last, day(due));
      if (last) run("INSERT INTO pm_completions (schedule_id, completed_on, source) VALUES (?, ?, 'legacy')", result.lastInsertRowid, last);
      return result;
    });
    send(res, 201, get('SELECT * FROM pm_schedule WHERE id = ?', r.lastInsertRowid));
  }),

  'POST /api/pm/:id/done': route(async (req, res) => {
    const row = get('SELECT * FROM pm_schedule WHERE id = ?', id(req.params.id));
    if (!row) return send(res, 404, { error: 'Schedule not found' });

    const today = todayInZone(timeZone());
    // Absent means "it was done today" — that default is fine. Present means the
    // caller said something specific, and it must be used or refused, never
    // quietly swapped for today (v1.0 did exactly that: HTTP 200, value ignored).
    let base = today;
    if (req.body?.on !== undefined && req.body.on !== null && req.body.on !== '') {
      const parsed = parseDay(req.body.on, 'on');
      if (parsed.error) return send(res, 400, { error: parsed.error });
      if (parsed.value > today) {
        return send(res, 400, { error: 'A maintenance task cannot be completed in the future' });
      }
      if (row.last_done && parsed.value < row.last_done) {
        return send(res, 400, {
          error: `This was last done on ${row.last_done}; a completion date cannot be earlier than that`,
        });
      }
      base = parsed.value;
    }

    transaction(() => {
      run(`UPDATE pm_schedule
           SET last_done = ?, next_due = date(?, '+' || interval_days || ' days')
           WHERE id = ?`, base, base, id(req.params.id));
      run("INSERT INTO pm_completions (schedule_id, completed_on, recorded_by, source) VALUES (?, ?, ?, 'recorded')",
        row.id, base, Number(req.user.sub));
    });
    send(res, 200, get('SELECT * FROM pm_schedule WHERE id = ?', id(req.params.id)));
  }),
};
