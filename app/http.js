// Everything a route needs to read a request and answer it, and nothing about
// any particular screen. `route()` is the one place a thrown error becomes a
// sentence rather than a stack trace.

import { currentUser } from './who.js';
import { timeZone } from './settings.js';

const JSON_HEADERS = { 'content-type': 'application/json; charset=utf-8' };
export const send = (res, status, body) => {
  res.writeHead(status, JSON_HEADERS);
  res.end(JSON.stringify(body));
};
// A malformed body is a client mistake, not a server crash. Rejecting with a
// typed error lets route() answer every handler with the same readable 400 —
// otherwise each handler has to remember a null check, and the one that forgets
// leaks "Cannot read properties of null" to the user (found in review of 7).
class BadBody extends Error {}
/** A body past the limit is refused before it is buffered, never after. */
export class TooLarge extends Error {}

// A request stream can only be read once, so the parse promise is cached on the
// request. That lets route() populate `req.body` for every request while the
// existing handlers keep calling readBody(req) and get the same object back.
export const readBody = (req) => {
  if (req._body) return req._body;
  req._body = new Promise((resolve, reject) => {
    // Bytes are collected and decoded once at the end. Decoding chunk by chunk
    // (`data += chunk`) turned a UTF-8 character split across two network reads
    // into two U+FFFD marks — Arabic or Urdu text, an em dash — stored for good.
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      chunks.push(c);
      if (size > 1_000_000) req.destroy();   // 1 MB cap: no giant photo payloads
    });
    req.on('end', () => {
      const data = Buffer.concat(chunks).toString('utf8');
      if (!data) return resolve({});
      try { resolve(JSON.parse(data)); } catch { reject(new BadBody('invalid JSON')); }
    });
  });
  return req._body;
};

// Only methods that can carry a body. A GET's stream is already at EOF, so
// attaching listeners to it would wait for an 'end' that has already fired.
/** A body of bytes rather than JSON: the one route that accepts a photograph.
 *  The cap is applied while reading, so an enormous upload never lands in memory.
 *
 *  A refused body is drained and thrown away rather than cut off. Destroying the
 *  socket the moment the cap is passed is the obvious implementation and it was
 *  the first one here — but it kills the connection before the 413 can be sent,
 *  so the browser sees a network error instead of "that file is too large".
 *  Draining keeps memory at the cap and the answer deliverable. */
export const readBytes = (req, max) => new Promise((resolve, reject) => {
  const chunks = [];
  let size = 0;
  let tooLarge = false;
  req.on('data', (chunk) => {
    if (tooLarge) return;                       // keep reading, keep nothing
    size += chunk.length;
    if (size > max) { tooLarge = true; chunks.length = 0; return; }
    chunks.push(chunk);
  });
  req.on('end', () => (tooLarge ? reject(new TooLarge('too large')) : resolve(Buffer.concat(chunks))));
  req.on('error', reject);
});

const HAS_BODY = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/** Wraps a handler so one bad request can never kill the server. */
export const route = (fn, opts = {}) => async (req, res) => {
  try {
    // Every API route requires a session, read or write. Only the two auth
    // routes are public, and they declare it with `{ public: true }` below.
    const user = currentUser(req);
    if (!user && !opts.public) return send(res, 401, { error: 'Please sign in' });
    req.user = user;
    if (user) res.setHeader('X-Workshop-Time-Zone', timeZone());
    // Handlers may read req.body directly. Before phase 9 nothing assigned it,
    // so `req.body?.on` was silently always undefined — the bug this phase exists
    // to fix. Populating it here means the next handler cannot repeat that.
    // A route that takes a file says so with `{ raw: true }`; parsing a JPEG as
    // JSON would answer 400 to every photograph.
    if (HAS_BODY.has(req.method) && !opts.raw) req.body = await readBody(req);
    await fn(req, res);
  } catch (err) {
    if (err instanceof BadBody) {
      return send(res, 400, { error: 'The request body is not valid JSON' });
    }
    if (err instanceof TooLarge) {
      return send(res, 413, { error: 'That file is too large' });
    }
    // Turn database constraint errors into messages a workshop user can act on.
    const raw = String(err.message);
    if (raw.includes('FOREIGN KEY')) {
      return send(res, 400, { error: 'That machine or part does not exist any more' });
    }
    if (raw.startsWith('CHECK constraint')) {
      return send(res, 400, { error: 'One of the values is not allowed (check status/priority)' });
    }
    if (raw.includes('UNIQUE constraint')) {
      return send(res, 400, { error: 'That record already exists' });
    }
    console.error(err);
    send(res, 400, { error: raw });
  }
};
export const id = (v) => Number(v);
export const day = (d) => (d ? new Date(d).toISOString().slice(0, 10) : null);
/** RFC 4180. A cell is quoted when it contains a comma, a quote, a line break or
 *  leading/trailing space; internal quotes are doubled. Applied to every cell
 *  rather than only the ones that look dangerous — the branch that decides is
 *  the branch that eventually gets it wrong. */
export function csvCell(value) {
  if (value === null || value === undefined) return '';
  let text = String(value);
  // A leading =, +, - or @ is executed as a formula by Excel and Sheets.
  // Prefixing with an apostrophe keeps the text and defuses it.
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  if (/[",\r\n]/.test(text) || /^\s|\s$/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function toCsv(rows, columns) {
  const line = (cells) => cells.map(csvCell).join(',');
  const body = rows.map((row) => line(columns.map((c) => row[c.key])));
  return [line(columns.map((c) => c.label)), ...body].join('\r\n') + '\r\n';
}

/** Everything a CSV download needs, including the BOM Excel wants. */
export function sendCsv(res, filename, rows, columns) {
  const body = '\uFEFF' + toCsv(rows, columns);
  res.writeHead(200, {
    'content-type': 'text/csv; charset=utf-8',
    'content-disposition': `attachment; filename="${filename}"`,
    'content-length': Buffer.byteLength(body),
  });
  res.end(body);
}
