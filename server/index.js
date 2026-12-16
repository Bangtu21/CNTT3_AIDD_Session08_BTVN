import {existsSync, readFileSync, statSync} from 'node:fs';
import {createServer} from 'node:http';
import {extname, join, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {db} from './db.js';
import {validateBookingDate} from '../shared/dateUtils.js';

const DIST_DIR = resolve(fileURLToPath(new URL('../dist', import.meta.url)));

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

const serveStatic = (urlPath, response) => {
  if (!existsSync(DIST_DIR)) return false;
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(urlPath);
  } catch {
    return false;
  }
  const relative = decodedPath === '/' ? 'index.html' : decodedPath.replace(/^\/+/, '');
  const candidate = resolve(DIST_DIR, relative);
  if (candidate !== DIST_DIR && !candidate.startsWith(DIST_DIR + sep)) {
    return false;
  }
  let target = candidate;
  if (!existsSync(target) || !statSync(target).isFile()) {
    const fallback = join(DIST_DIR, 'index.html');
    if (!existsSync(fallback)) return false;
    target = fallback;
  }
  const contentType = MIME_TYPES[extname(target)] || 'application/octet-stream';
  response.writeHead(200, {'content-type': contentType});
  response.end(readFileSync(target));
  return true;
};

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const readJson = async (request) => {
  if (request.body !== undefined) {
    return typeof request.body === 'string' ? JSON.parse(request.body) : request.body;
  }
  let raw = '';
  for await (const chunk of request) raw += chunk;
  return JSON.parse(raw);
};

const parseGuests = (raw) => {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string' && item.trim()) : [];
  } catch {
    return [];
  }
};

const normalizeGuests = (input) => {
  const list = Array.isArray(input)
    ? input
    : typeof input === 'string'
      ? input.split(/[\n,;]+/)
      : [];
  const seen = new Set();
  const result = [];
  for (const item of list) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    result.push(trimmed);
  }
  return result;
};

const formatBooking = (row) => (row ? {...row, guests: parseGuests(row.guests)} : null);

const BOOKING_SELECT = `
  SELECT b.id, b.room_id AS roomId, r.name AS roomName, b.owner, b.title,
         b.date, b.start_time AS startTime, b.end_time AS endTime, b.guests
  FROM bookings b
  JOIN rooms r ON r.id = b.room_id
`;

export async function handleRequest(request, response) {
  const url = new URL(request.url, 'http://localhost');
  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    return send(response, 200, db.prepare('SELECT * FROM rooms').all());
  }
  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const owner = url.searchParams.get('owner');
    const baseQuery = `${BOOKING_SELECT} WHERE b.cancelled_at IS NULL`;
    const rows = owner
      ? db.prepare(`${baseQuery} AND b.owner = ? ORDER BY b.date ASC, b.start_time ASC`).all(owner)
      : db.prepare(`${baseQuery} ORDER BY b.date ASC, b.start_time ASC`).all();
    return send(response, 200, rows.map(formatBooking));
  }
  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let body;
    try {
      body = await readJson(request);
    } catch {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const {roomId, owner, title, date, startTime, endTime, guests} = body || {};
    if (!roomId || !owner || !title || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const dateError = validateBookingDate(date);
    if (dateError) {
      return send(response, 400, {error: dateError});
    }
    const normalizedGuests = normalizeGuests(guests);
    const clash = db
      .prepare('SELECT id FROM bookings WHERE room_id = ? AND date = ? AND cancelled_at IS NULL AND start_time < ? AND end_time > ?')
      .get(roomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    db.prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, guests) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
      roomId, owner, title, date, startTime, endTime, JSON.stringify(normalizedGuests),
    );
    return send(response, 201, {ok: true});
  }
  const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if (request.method === 'PATCH' && cancelMatch) {
    const id = Number(cancelMatch[1]);
    const result = db
      .prepare('UPDATE bookings SET cancelled_at = ? WHERE id = ? AND cancelled_at IS NULL')
      .run(new Date().toISOString(), id);
    if (result.changes === 0) {
      return send(response, 404, {error: 'Không tìm thấy'});
    }
    return send(response, 200, {ok: true});
  }
  const rescheduleMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/reschedule$/);
  if (request.method === 'PATCH' && rescheduleMatch) {
    const id = Number(rescheduleMatch[1]);
    let body;
    try {
      body = await readJson(request);
    } catch {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const {startTime, endTime} = body || {};
    if (!startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const existing = db
      .prepare('SELECT id, room_id, owner, title, date, guests FROM bookings WHERE id = ? AND cancelled_at IS NULL')
      .get(id);
    if (!existing) {
      return send(response, 404, {error: 'Không tìm thấy'});
    }
    const dateError = validateBookingDate(existing.date, {enforceMaxAdvance: false});
    if (dateError) {
      return send(response, 400, {error: dateError});
    }
    const clash = db
      .prepare('SELECT id FROM bookings WHERE room_id = ? AND date = ? AND cancelled_at IS NULL AND id != ? AND start_time < ? AND end_time > ?')
      .get(existing.room_id, existing.date, id, endTime, startTime);
    if (clash) {
      return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    }
    let newId;
    db.exec('BEGIN');
    try {
      const updated = db
        .prepare('UPDATE bookings SET cancelled_at = ? WHERE id = ? AND cancelled_at IS NULL')
        .run(new Date().toISOString(), id);
      if (updated.changes === 0) {
        db.exec('ROLLBACK');
        return send(response, 404, {error: 'Không tìm thấy'});
      }
      const inserted = db
        .prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, guests) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(existing.room_id, existing.owner, existing.title, existing.date, startTime, endTime, existing.guests ?? '[]');
      newId = Number(inserted.lastInsertRowid);
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
    const booking = formatBooking(db.prepare(`${BOOKING_SELECT} WHERE b.id = ?`).get(newId));
    return send(response, 200, {ok: true, booking});
  }
  const guestsMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/guests$/);
  if (request.method === 'PATCH' && guestsMatch) {
    const id = Number(guestsMatch[1]);
    let body;
    try {
      body = await readJson(request);
    } catch {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    if (!body || !Array.isArray(body.guests)) {
      return send(response, 400, {error: 'Danh sách khách mời chưa hợp lệ'});
    }
    const normalizedGuests = normalizeGuests(body.guests);
    const result = db
      .prepare('UPDATE bookings SET guests = ? WHERE id = ? AND cancelled_at IS NULL')
      .run(JSON.stringify(normalizedGuests), id);
    if (result.changes === 0) {
      return send(response, 404, {error: 'Không tìm thấy'});
    }
    const booking = formatBooking(db.prepare(`${BOOKING_SELECT} WHERE b.id = ?`).get(id));
    return send(response, 200, {ok: true, booking});
  }
  if ((request.method === 'GET' || request.method === 'HEAD') && !url.pathname.startsWith('/api/')) {
    if (serveStatic(url.pathname, response)) return;
  }
  return send(response, 404, {error: 'Không tìm thấy'});
}

const isMainModule =
  process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule) {
  const port = Number(process.env.PORT) || 5191;
  createServer(handleRequest).listen(port, () => {
    console.log(`Server: http://localhost:${port}`);
  });
}
