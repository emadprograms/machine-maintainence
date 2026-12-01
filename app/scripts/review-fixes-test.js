// Regression tests for the 2026-12-01 code review: one check per finding, each
// written so it fails if the defect it guards is put back.
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';
import { createServer, request } from 'node:http';
import { DatabaseSync } from 'node:sqlite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = mkdtempSync(join(tmpdir(), 'mm-review-fixes-'));
const dbPath = join(dir, 'maintain.db');
const port = await new Promise((resolve) => {
  const probe = createServer().listen(0, () => { const p = probe.address().port; probe.close(() => resolve(p)); });
});
const env = { ...process.env, PORT: String(port), MM_DATA: dir, MM_DB: dbPath,
  MM_ADMIN_PASSWORD: 'admin-password', MM_MAX_UPLOAD_MB: '1' };
const server = spawn(process.execPath, ['--no-warnings=ExperimentalWarning', 'server.js'], { cwd: root, env, stdio: 'ignore' });
const base = `http://localhost:${port}`;
const delay = (n) => new Promise((r) => setTimeout(r, n));

function client() {
  let cookie = '';
  const call = async (path, { method = 'GET', body, raw, headers = {} } = {}) => {
    const response = await fetch(base + path, { method,
      headers: { cookie, ...(raw ? {} : { 'content-type': 'application/json' }), ...headers },
      body: raw || (body === undefined ? undefined : JSON.stringify(body)) });
    if (response.headers.has('set-cookie')) cookie = response.headers.get('set-cookie').split(';')[0];
    const bytes = Buffer.from(await response.arrayBuffer());
    let data; try { data = JSON.parse(bytes); } catch { data = null; }
    return { status: response.status, data };
  };
  call.cookie = () => cookie;
  return call;
}
const signIn = async (email, password) => {
  const c = client();
  assert.equal((await c('/api/login', { method: 'POST', body: { email, password } })).status, 200, `sign in ${email}`);
  return c;
};
const resetScript = (...args) => spawnSync(process.execPath,
  ['--no-warnings=ExperimentalWarning', 'reset-password.js', ...args], { cwd: root, env, encoding: 'utf8' });

try {
  let ready = false;
  for (let i = 0; i < 100 && server.exitCode === null; i++) { try { await fetch(base); ready = true; break; } catch { await delay(100); } }
  assert.ok(ready, 'test server failed to start');
  const admin = await signIn('admin@local', 'admin-password');
  const me = (await admin('/api/me')).data;

  // 1. A malformed address is a 400, not a dead server — even before signing in.
  const anon = client();
  const bad = await anon('/api/uploads/%ZZ', { method: 'DELETE' });
  assert.equal(bad.status, 400, 'bad percent-escape answers 400');
  assert.equal((await anon('/api/equipment/%E0%A4%A/photo')).status, 400, 'truncated escape answers 400');
  assert.equal(server.exitCode, null, 'server is still running');
  assert.equal((await admin('/api/equipment')).status, 200, 'server still answers afterwards');

  // 2. The last active administrator cannot be demoted.
  const demoteSelf = await admin(`/api/users/${me.sub}`, { method: 'PUT', body: { role: 'tech' } });
  assert.equal(demoteSelf.status, 400, 'sole admin cannot demote themselves');
  assert.match(demoteSelf.data.error, /only active administrator/);
  const second = await admin('/api/users', { method: 'POST', body: { name: 'Second', email: 'second@local', password: 'second-password', role: 'admin' } });
  assert.equal(second.status, 201);
  const secondAdmin = await signIn('second@local', 'second-password');
  assert.equal((await secondAdmin(`/api/users/${second.data.id}`, { method: 'PUT', body: { active: false } })).status, 400,
    'an admin still cannot disable themselves');
  assert.equal((await admin(`/api/users/${second.data.id}`, { method: 'PUT', body: { role: 'tech' } })).status, 200,
    'demoting another admin is fine while one admin remains');
  assert.equal((await admin(`/api/users/${second.data.id}`, { method: 'PUT', body: { role: 'admin' } })).status, 200);
  assert.equal((await admin(`/api/users/${me.sub}`, { method: 'PUT', body: { role: 'tech' } })).status, 200,
    'with a second admin, the first may step down');
  assert.equal((await secondAdmin(`/api/users/${second.data.id}`, { method: 'PUT', body: { role: 'tech' } })).status, 400,
    'and then the second is the last one and cannot');
  assert.equal((await secondAdmin(`/api/users/${me.sub}`, { method: 'PUT', body: { role: 'admin' } })).status, 200);

  // 4. A new password signs that person out everywhere else.
  const tech = await admin('/api/users', { method: 'POST', body: { name: 'Tech', email: 'tech@local', password: 'tech-password' } });
  assert.equal(tech.status, 201);
  const techSession = await signIn('tech@local', 'tech-password');
  assert.equal((await techSession('/api/equipment')).status, 200);
  assert.equal((await admin(`/api/users/${tech.data.id}`, { method: 'PUT', body: { password: 'new-tech-password' } })).status, 200);
  assert.equal((await techSession('/api/equipment')).status, 401, 'old session stops working after a password reset');
  await signIn('tech@local', 'new-tech-password');
  const otherAdminTab = await signIn('admin@local', 'admin-password');
  assert.equal((await admin(`/api/users/${me.sub}`, { method: 'PUT', body: { password: 'admin-password-2' } })).status, 200);
  assert.equal((await admin('/api/equipment')).status, 200, 'changing your own password keeps you signed in here');
  assert.equal((await otherAdminTab('/api/equipment')).status, 401, 'but signs your other sessions out');

  // 3. reset-password.js refuses a flag with no value instead of setting "undefined".
  for (const args of [['--password'], ['--password', '--email', 'admin@local'], ['--email']]) {
    const run = resetScript(...args);
    assert.equal(run.status, 1, `reset-password ${args.join(' ')} exits with an error`);
    assert.match(run.stderr, /needs a value/);
  }
  assert.equal((await admin('/api/equipment')).status, 200, 'a refused reset changes nothing and signs nobody out');
  await signIn('admin@local', 'admin-password-2');
  const undefinedLogin = await client()('/api/login', { method: 'POST', body: { email: 'admin@local', password: 'undefined' } });
  assert.equal(undefinedLogin.status, 401, 'the password was never set to the word "undefined"');

  // 6. Multi-byte text split across network reads is stored intact.
  const machine = (await admin('/api/equipment', { method: 'POST', body: { name: 'Lathe' } })).data;
  const notes = 'صيانة — المضخة '.repeat(40);
  const body = Buffer.from(JSON.stringify({ notes }));
  const cut = body.indexOf(Buffer.from('ص')) + 1;            // inside a two-byte character
  const status = await new Promise((resolve, reject) => {
    const req = request(`${base}/api/equipment/${machine.id}`, { method: 'PUT',
      headers: { 'content-type': 'application/json', 'content-length': body.length, cookie: admin.cookie() } },
    (res) => { res.resume(); res.on('end', () => resolve(res.statusCode)); });
    req.on('error', reject);
    req.write(body.subarray(0, cut));
    setTimeout(() => req.end(body.subarray(cut)), 80);       // a separate chunk on the server
  });
  assert.equal(status, 200);
  const saved = (await admin('/api/equipment')).data.find((m) => m.id === machine.id);
  assert.ok(!saved.notes.includes('�'), 'no character was turned into U+FFFD');
  assert.equal(saved.notes.trim(), notes.trim(), 'text split across reads is stored intact');

  // 5. An upload over the cap is refused, and nothing is left on disk.
  const photos = join(dir, 'photos');
  const before = readdirSync(photos).length;
  const jpeg = (size) => Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.alloc(size, 1)]);
  const tooBig = await admin('/api/uploads?kind=media', { method: 'POST', raw: jpeg(2 * 1024 * 1024),
    headers: { 'content-type': 'application/octet-stream', 'x-upload-name': 'big.jpg' } });
  assert.equal(tooBig.status, 413, 'a 2 MB upload is refused under a 1 MB cap');
  assert.match(tooBig.data.error, /too large/);
  assert.equal(readdirSync(photos).length, before, 'the refused upload left no file behind');
  const small = await admin('/api/uploads?kind=media', { method: 'POST', raw: jpeg(200 * 1024),
    headers: { 'content-type': 'application/octet-stream', 'x-upload-name': 'small.jpg' } });
  assert.equal(small.status, 201, 'an upload under the cap still works');

  // 7. Using a part: 0 and fractions are refused, and take nothing from stock.
  const part = (await admin('/api/parts', { method: 'POST', body: { name: 'Bearing', qty: 10 } })).data;
  const job = (await admin('/api/work-orders', { method: 'POST', body: { equipment_id: machine.id, title: 'Noise' } })).data;
  const stock = async () => (await admin('/api/parts')).data.find((p) => p.id === part.id).qty;
  for (const qty of [0, '0', -1, 1.5, 'two']) {
    const r = await admin(`/api/work-orders/${job.id}/parts`, { method: 'POST', body: { part_id: part.id, qty } });
    assert.equal(r.status, 400, `qty ${JSON.stringify(qty)} is refused`);
  }
  assert.equal(await stock(), 10, 'refused quantities took nothing from stock');
  assert.equal((await admin(`/api/work-orders/${job.id}/parts`, { method: 'POST', body: { part_id: part.id } })).status, 200,
    'no quantity still means one');
  assert.equal(await stock(), 9);

  // 8. Maintenance intervals are whole days.
  for (const interval_days of [0.5, 1.25, 99999]) {
    const r = await admin('/api/pm', { method: 'POST', body: { equipment_id: machine.id, task: 'Grease', interval_days } });
    assert.equal(r.status, 400, `interval ${interval_days} is refused`);
  }

  // 10. "Due within 0 days" means today and overdue, not a week.
  const day = (offset) => new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);
  const overdue = (await admin('/api/pm', { method: 'POST', body: { equipment_id: machine.id, task: 'Overdue', interval_days: 7, next_due: day(-2) } })).data;
  const soon = (await admin('/api/pm', { method: 'POST', body: { equipment_id: machine.id, task: 'Soon', interval_days: 7, next_due: day(3) } })).data;
  const due = async (q) => (await admin(`/api/pm/due${q}`)).data.map((p) => p.id);
  assert.deepEqual(await due('?days=0'), [overdue.id], 'days=0 lists only what is due now');
  assert.deepEqual((await due('?days=7')).sort(), [overdue.id, soon.id].sort());
  assert.deepEqual((await due('')).sort(), [overdue.id, soon.id].sort(), 'no value still means a week');
  for (const q of ['?days=-1', '?days=1.5', '?days=x']) assert.equal((await admin(`/api/pm/due${q}`)).status, 400, `${q} is refused`);

  // 9. Numbering continues past 9999 in a year.
  const code = job.code, year = code.split('-')[1];
  const db = new DatabaseSync(dbPath);
  db.prepare('UPDATE work_orders SET code = ? WHERE id = ?').run(`WO-${year}-10000`, job.id);
  db.close();
  const next = await admin('/api/work-orders', { method: 'POST', body: { equipment_id: machine.id, title: 'After 10000' } });
  assert.equal(next.status, 201, 'a work order can still be created after WO-YYYY-10000');
  assert.equal(next.data.code, `WO-${year}-10001`);

  console.log('Review fixes: crash, last admin, reset flag, sessions, UTF-8, upload cap, parts, intervals, due days and numbering passed');
} finally {
  server.kill();
  await new Promise((resolve) => (server.exitCode !== null ? resolve() : server.once('exit', resolve)));
  for (let i = 0; i < 20; i++) { try { rmSync(dir, { recursive: true, force: true }); break; } catch { await delay(150); } }
}
