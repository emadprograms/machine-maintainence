// An authenticated, fresh snapshot is rendered locally: no service, library or
// data sent away. Images must finish loading before the print dialog appears.
import { zoneDateTime } from './time-zone.js';
const root = document.querySelector('#print-job'), button = document.querySelector('#print-button');
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const value = (v, fallback = 'Not recorded') => v === null || v === undefined || v === '' ? fallback : esc(v);
const money = (v) => Number(v || 0).toFixed(2);
const item = (label, v) => `<div><dt>${esc(label)}</dt><dd>${value(v)}</dd></div>`;
const photo = (src, label) => `<figure><img src="${src}" alt="${esc(label)}"><figcaption>${esc(label)}</figcaption></figure>`;
const paragraphs = (v) => value(v).replace(/\n/g, '<br>');
const unitPrice = (v) => Math.round(Number(v) * 100) / 100 === Number(v) ? Number(v).toFixed(2) : String(Number(v));

const lineCost = (p) => Math.round(Number(p.qty) * Number(p.unit_price || 0) * 100) / 100;
// Stored timestamps are UTC text ("2026-11-06 15:26:57") or a bare day.
const instant = (v) => {
  if (!v) return NaN;
  const s = String(v).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return Date.parse(`${s}T00:00:00Z`);
  return Date.parse(/[zZ]$|[+-]\d\d:?\d\d$/.test(s) ? s.replace(' ', 'T') : `${s.replace(' ', 'T')}Z`);
};
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
/** "2 days 4 hours", "3 hours 20 minutes", "45 minutes": how long between two stamps. */
export function duration(from, to) {
  const ms = instant(to) - instant(from);
  if (!(ms >= 0)) return null;
  const minutes = Math.round(ms / 60000), days = Math.floor(minutes / 1440), hours = Math.floor((minutes % 1440) / 60), mins = minutes % 60;
  if (days) return [plural(days, 'day'), hours && plural(hours, 'hour')].filter(Boolean).join(' ');
  if (hours) return [plural(hours, 'hour'), mins && plural(mins, 'minute')].filter(Boolean).join(' ');
  return minutes ? plural(minutes, 'minute') : 'Less than a minute';
}
// On paper a link goes nowhere: say where the file is, and keep the link for the screen.
const inApp = (text, href, action) => `<p class="paper-note">${text} <span class="print-only">(view it in the app)</span><a class="screen-only" href="${href}">${action}</a></p>`;
const signBox = (role) => `<div class="sign-box"><h3>${esc(role)}</h3>${['Name', 'Signature', 'Date'].map((l) => `<div class="sign-line"><span>${l}</span></div>`).join('')}</div>`;

function render({ job, updates, parts, time_zone = 'UTC', printed_at = null, printed_by = null }) {
  const stamp = (v) => v ? `${zoneDateTime(v, time_zone) || v} ${time_zone}` : null;
  const photos = (u) => (u.photos || []).map((id, i) => (u.photo_videos || []).includes(id)
    ? inApp(`Stage ${Number(u.stage)} · Video ${i + 1}`, `/api/work-orders/${job.id}/updates/${u.id}/photos/${id}`, 'Open video')
    : photo(`/api/work-orders/${job.id}/updates/${u.id}/photos/${id}`, `Stage ${u.stage} · Photo ${i + 1}`)).join('');
  const stageRows = (u) => (u.parts || []).map((p) => `<tr><td>${esc(p.part_name)}</td><td>${Number(p.qty)}</td><td>${unitPrice(p.unit_price)}</td><td>${money(lineCost(p))}</td></tr>`).join('');
  const stageTotal = (u) => money((u.parts || []).reduce((sum, p) => sum + lineCost(p), 0));
  const stageMarkup = updates.map((u) => `<article class="print-stage"><div class="stage-title"><h3>Stage ${Number(u.stage)}</h3><span>${value(stamp(u.created_at))}</span></div>
    <p class="meta">${value(u.author)} · ${Number(u.hours)} ${Number(u.hours) === 1 ? 'hour' : 'hours'}${u.edited_by ? ` · Edited by ${esc(u.edited_by)}${u.edited_at ? ` on ${esc(stamp(u.edited_at))}` : ''}` : ''}</p>
    <p>${paragraphs(u.message)}</p>${u.machine_running == null ? '' : `<p class="meta">Machine: ${u.machine_running ? 'Running' : 'Out of service'}</p>`}
    ${u.parts?.length ? `<h4>Parts used in this stage</h4><table><thead><tr><th>Part</th><th>Quantity</th><th>Actual unit cost</th><th>Cost</th></tr></thead><tbody>${stageRows(u)}</tbody><tfoot><tr><td colspan="3">Stage parts cost</td><td>${stageTotal(u)}</td></tr></tfoot></table>` : ''}
    ${u.photos?.length ? `<h4>Stage media</h4><div class="print-photos">${photos(u)}</div>` : ''}${u.report ? inApp(`Attached job report: <strong>${esc(u.report.original_name)}</strong>`, `/api/work-orders/${job.id}/updates/${u.id}/report`, 'Download') : ''}</article>`).join('');
  const started = updates[0]?.created_at;
  const closed = job.status === 'done' && job.closed_at;
  const openTime = closed ? duration(job.created_at, job.closed_at) : duration(job.created_at, printed_at || new Date().toISOString());
  const faultVideo = job.photo && /\.(mp4|mov|webm)$/i.test(job.photo);
  // The header identifies the job and the machine it is about, so a single page or a
  // stack of printouts can be matched to the machine without reading further.
  const headFact = (label, v) => `<div><dt>${esc(label)}</dt><dd>${value(v, '—')}</dd></div>`;
  root.innerHTML = `<header class="print-head"><div class="head-top"><div><p class="eyebrow">WORK ORDER</p><h1>${value(job.code, `Job ${job.id}`)}</h1><p class="print-machine">${value(job.equipment_name)}</p></div><div class="status">${esc(job.status.replace('_',' '))}</div></div>
    <dl class="head-machine" aria-label="Machine details">${headFact('Barcode', job.barcode)}${headFact('Model', job.equipment_model)}${headFact('Serial number', job.equipment_serial_number)}${headFact('Manufacturer', job.equipment_manufacturer)}${headFact('Category', job.equipment_category)}${headFact('Location', job.equipment_location)}</dl></header>
    <section><h2>Reported problem</h2><p class="problem">${paragraphs(job.title)}</p><dl class="details">${item('Priority', job.priority)}${item('Stops the machine', job.stops_machine == null ? null : job.stops_machine ? 'Yes' : 'No')}${item('Reported by', job.reported_by)}${item('Assigned to', job.assignee_name)}${item('Reported', stamp(job.created_at))}${item('Work started', started ? stamp(started) : 'Not started')}${item('Last noted machine state', job.last_reported_running == null ? 'Not reported' : job.last_reported_running ? 'Running' : 'Out of service')}</dl>
    <h3>Notes</h3><p>${paragraphs(job.notes)}</p>${job.photo ? `<h3>Fault media</h3><div class="print-photos">${faultVideo ? inApp('Fault video', `/api/work-orders/${job.id}/photo`, 'Open video') : photo(`/api/work-orders/${job.id}/photo?v=${encodeURIComponent(job.photo)}`, 'Fault photo')}</div>` : ''}</section>
    <section><h2>Work updates <span class="count">${updates.length}</span></h2>${stageMarkup || '<p class="muted">No stages recorded.</p>'}</section>
    <section><h2>Parts summary</h2>${parts.length ? `<table><thead><tr><th>Part</th><th>Reference</th><th>Quantity</th><th>Total cost</th></tr></thead><tbody>${parts.map((p) => `<tr><td>${esc(p.name)}</td><td>${value(p.reference, '—')}</td><td>${Number(p.qty)}</td><td>${money(p.display_cost)}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">No parts recorded.</p>'}</section>
    <section><h2>Closure and totals</h2><dl class="details">${item('Closed', job.status === 'done' ? stamp(job.closed_at) : 'Not yet, job still open')}${item(closed ? 'Time open' : 'Open so far', openTime)}${item('Total service hours', job.effective_hours)}${item('Total cost (parts only)', money(job.total_cost))}${job.verified_by ? item('Checked by', job.verified_by) : ''}</dl>${job.resolution ? `<h3>Closing note</h3><p>${paragraphs(job.resolution)}</p>` : ''}</section>
    <section class="sign-off"><h2>Sign-off</h2><div class="sign-grid">${signBox('Technician')}${signBox('Supervisor (checked by)')}</div></section>
    <p class="printed-note">Printed ${value(stamp(printed_at), 'just now')}${printed_by ? ` by ${esc(printed_by)}` : ''} · Times are in ${esc(time_zone)}</p>`;
  document.title = `${job.code || `Job ${job.id}`} — Work order`;
}

async function waitForImages() {
  const images = [...root.querySelectorAll('img')];
  await Promise.all(images.map((img) => new Promise((resolve) => {
    const done = () => {
      if (!img.naturalWidth) { const notice = document.createElement('p'); notice.className = 'image-error'; notice.textContent = `${img.alt} unavailable`; img.replaceWith(notice); }
      resolve();
    };
    if (img.complete) return done();
    img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true });
  })));
}

button.addEventListener('click', () => window.print());
try {
  const id = new URLSearchParams(location.search).get('id');
  if (!/^\d+$/.test(id || '') || Number(id) < 1) throw new Error('Invalid work order number.');
  const response = await fetch(`/api/work-orders/${id}/print`, { credentials: 'same-origin' });
  if (!response.ok) throw new Error(response.status === 401 ? 'Please sign in in the main app, then reload this page.' : 'Could not load this work order.');
  const snapshot = await response.json();
  if (snapshot.cost_basis !== 'parts') throw new Error('Parts-only costs are unavailable. Restart the server after updating.');
  render(snapshot);
  let timer;
  try { await Promise.race([waitForImages(), new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Photos are taking too long to load. Reload this page before printing.')), 15000); })]); }
  finally { clearTimeout(timer); }
  button.disabled = false;
  window.print();
} catch (error) { root.innerHTML = `<p class="image-error" role="alert">${esc(error.message)}</p>`; }
