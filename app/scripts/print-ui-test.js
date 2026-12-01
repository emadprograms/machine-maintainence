// Run the real print page module without a browser dependency. Chromium also
// exercises the actual print-to-PDF layout in the milestone verification.
import assert from 'node:assert/strict';
let root, button, prints, requests, images;
function setup(search, data, status = 200) {
  images = []; prints = 0; requests = [];
  root = { innerHTML: '', querySelectorAll: () => images };
  button = { disabled: true, addEventListener(event, handler) { this[event] = handler; } };
  globalThis.document = { title: '', querySelector: (s) => s === '#print-job' ? root : button,
    createElement: () => ({ className: '', textContent: '' }) };
  globalThis.location = { search };
  globalThis.window = { print: () => { prints++; } };
  globalThis.fetch = async (url) => { requests.push(url); return { ok: status === 200, status, json: async () => data }; };
}
const job = { id: 42, code: 'WO-42', equipment_name: 'Pump <unsafe>', status: 'done', title: 'Broken <seal>',
  priority: 'high', reported_by: 'Alice', assignee_name: 'Tech', created_at: '2026-01-01',
  last_reported_running: 0, notes: '<script>alert(1)</script>', photo: 'picture.png', barcode: '101220054',
  equipment_category: 'Pump', equipment_location: 'Bay', equipment_manufacturer: 'ACME',
  effective_hours: 3, parts_cost_display: 1.01, total_cost: 1.01, resolution: 'Replaced seal', verified_by: 'Inspector' };
const data = { job, cost_basis: 'parts', parts: [{ name: 'Seal', reference: 'A1', qty: 1, display_cost: 1.01 }],
  updates: [{ id: 10, stage: 1, message: 'Repaired <seal>', hours: 2, author: 'Tech', created_at: '2026-01-02',
    edited_by: 'Admin', edited_at: '2026-01-03', machine_running: 1, photos: [11],
    parts: [{ part_name: 'Seal', qty: 1, unit_price: 1.005 }] }] };
setup('?id=42', data); await import('../public/print-job.js?success');
assert.deepEqual(requests, ['/api/work-orders/42/print']);
for (const text of ['WO-42', 'Pump &lt;unsafe&gt;', 'Broken &lt;seal&gt;', '&lt;script&gt;alert(1)&lt;/script&gt;',
  '101220054', 'Stage 1', 'Repaired &lt;seal&gt;', '1.005', '1.01', 'Total service hours', 'Inspector', 'Replaced seal',
  '/api/work-orders/42/photo?v=picture.png', '/api/work-orders/42/updates/10/photos/11', 'Out of service']) assert.ok(root.innerHTML.includes(text), text);
assert.doesNotMatch(root.innerHTML, /Hourly rate|Labour cost/);
assert.equal(button.disabled, false); assert.equal(prints, 1); button.click(); assert.equal(prints, 2);
assert.match(document.title, /WO-42/);
// 261201: what the printed job adds — stops-the-machine, work start, time open,
// per-stage line costs, sign-off lines, printed on/by, and paper-friendly media.
{
  const full = { ...data, printed_at: '2026-01-05 09:00:00', printed_by: 'Sam <Admin>',
    job: { ...job, stops_machine: 1, created_at: '2026-01-01 08:00:00', closed_at: '2026-01-03 18:30:00', photo: 'fault.mp4' },
    updates: [{ ...data.updates[0], created_at: '2026-01-01 09:15:00', photos: [11, 12], photo_videos: [12],
      report: { original_name: 'Inspection <v2>.pdf' },
      parts: [{ part_name: 'Seal', qty: 1, unit_price: 1.005 }, { part_name: 'Bolt', qty: 2, unit_price: 3.25 }] }] };
  setup('?id=42', full); const page = await import('../public/print-job.js?full'); const html = root.innerHTML;
  assert.match(html, /<dt>Stops the machine<\/dt><dd>Yes<\/dd>/);
  // The header names the machine and its details; they are not repeated in a section.
  const head = html.match(/<header class="print-head">[\s\S]*?<\/header>/)?.[0] || '';
  for (const [label, shown] of [['Barcode', '101220054'], ['Model', '—'], ['Serial number', '—'], ['Manufacturer', 'ACME'], ['Category', 'Pump'], ['Location', 'Bay']]) {
    assert.ok(head.includes(`<dt>${label}</dt><dd>${shown}</dd>`), `header shows ${label}`);
  }
  assert.match(head, /Pump &lt;unsafe&gt;/);
  assert.doesNotMatch(html, /<h2>Machine details<\/h2>/, 'machine details are printed once, in the header');
  assert.match(html, /<dt>Work started<\/dt><dd>2026-01-01 09:15/);
  assert.match(html, /<dt>Time open<\/dt><dd>2 days 10 hours<\/dd>/, 'report to closure');
  assert.match(html, /<td>Bolt<\/td><td>2<\/td><td>3.25<\/td><td>6.50<\/td>/, 'each stage part has its line cost');
  assert.match(html, /Stage parts cost<\/td><td>7.50</, 'and the stage has a subtotal');
  assert.match(html, /<dt>Total cost \(parts only\)<\/dt><dd>1.01<\/dd>/);
  assert.doesNotMatch(html, /<dt>Parts cost<\/dt>/, 'the same total is not printed twice');
  assert.match(html, /class="sign-off"[\s\S]*Technician[\s\S]*Supervisor \(checked by\)/);
  assert.equal((html.match(/class="sign-line"/g) || []).length, 6, 'name, signature and date for each role');
  assert.match(html, /Printed 2026-01-05 09:00:00 UTC by Sam &lt;Admin&gt; · Times are in UTC/);
  assert.match(html, /Stage 1 · Video 2 <span class="print-only">\(view it in the app\)<\/span><a class="screen-only" href="\/api\/work-orders\/42\/updates\/10\/photos\/12">Open video/);
  assert.match(html, /Attached job report: <strong>Inspection &lt;v2&gt;.pdf<\/strong> <span class="print-only">/);
  assert.match(html, /Fault video <span class="print-only">/);
  assert.equal(page.duration('2026-01-01 08:00:00', '2026-01-01 08:45:00'), '45 minutes');
  assert.equal(page.duration('2026-01-01 08:00:00', '2026-01-01 11:20:00'), '3 hours 20 minutes');
  assert.equal(page.duration('2026-01-01', '2026-01-02'), '1 day');
  assert.equal(page.duration('2026-01-01 08:00:00', '2026-01-01 08:00:10'), 'Less than a minute');
  assert.equal(page.duration('2026-01-02', '2026-01-01'), null, 'a reversed range is not a duration');
  setup('?id=42', { ...full, job: { ...full.job, status: 'in_progress', closed_at: null } });
  await import('../public/print-job.js?open');
  assert.match(root.innerHTML, /<dt>Open so far<\/dt><dd>4 days 1 hour<\/dd>/, 'an open job counts to the moment it was printed');
  assert.match(root.innerHTML, /<dt>Closed<\/dt><dd>Not yet, job still open<\/dd>/, 'an unfinished job is not shown as missing a date');
  assert.match(html, /<dt>Closed<\/dt><dd>2026-01-03 18:30/, 'a completed job shows when it was closed');
}
setup('?id=42', { job: { ...job, last_reported_running: null, photo: null, verified_by: null, resolution: null }, cost_basis: 'parts', parts: [], updates: [] });
await import('../public/print-job.js?empty');
assert.doesNotMatch(root.innerHTML, /Checked by|Closing note/, 'blank historical fields are left out, not printed as "Not recorded"');
assert.match(root.innerHTML, /<dt>Work started<\/dt><dd>Not started<\/dd>/);
assert.match(root.innerHTML, /No stages recorded/); assert.match(root.innerHTML, /No parts recorded/);
assert.match(root.innerHTML, /Not reported/); assert.doesNotMatch(root.innerHTML, /Fault photo/);
setup('?id=42', { job, parts: [], updates: [] }); await import('../public/print-job.js?old-server');
assert.match(root.innerHTML, /Restart the server/); assert.equal(button.disabled, true); assert.equal(prints, 0);
setup('?id=42', null, 401); await import('../public/print-job.js?unauthorized');
assert.match(root.innerHTML, /Please sign in/); assert.equal(button.disabled, true); assert.equal(prints, 0);
setup('?id=42', null, 404); await import('../public/print-job.js?missing');
assert.match(root.innerHTML, /Could not load/); assert.equal(prints, 0);
setup('?id=not-an-id', data); await import('../public/print-job.js?invalid');
assert.match(root.innerHTML, /Invalid work order/); assert.equal(requests.length, 0);
setup('?id=42', data);
let replacement; images.push({ complete: true, naturalWidth: 0, alt: 'Fault photo', replaceWith: (el) => { replacement = el; } });
await import('../public/print-job.js?missing-photo');
assert.equal(replacement.textContent, 'Fault photo unavailable'); assert.equal(prints, 1);
setup('?id=42', data);
images.push({ complete: false, addEventListener() {} });
const realSetTimeout = globalThis.setTimeout;
globalThis.setTimeout = (f) => { queueMicrotask(f); return 0; };
try { await import('../public/print-job.js?timeout'); } finally { globalThis.setTimeout = realSetTimeout; }
assert.match(root.innerHTML, /taking too long/); assert.equal(button.disabled, true); assert.equal(prints, 0);
console.log('Print page interactions passed');
