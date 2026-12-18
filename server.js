// ===== TCG-Beta: Server mit Räumen =====
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const express = require('express');
const { WebSocketServer } = require('ws');
const { makeHost } = require('./public/host.js');
const T = require('./public/engine.js');

const app = express();
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '1h' }));
app.get('/health', (req, res) => res.send('ok'));
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

const rooms = new Map();
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newCode() { let c; do { c = Array.from({ length: 4 }, () => ALPHA[crypto.randomInt(ALPHA.length)]).join(''); } while (rooms.has(c)); return c; }
const token = () => crypto.randomBytes(12).toString('hex');
const clean = (s, n) => String(s || '').replace(/[<>]/g, '').trim().slice(0, n);
function rules(s = {}) {
  const pick = (v, ok, d) => ok.includes(+v) ? +v : d;
  return { lp: pick(s.lp, [4000, 6000, 8000], 8000), special: pick(s.special, [1, 2, 3, 99], 2), traps: pick(s.traps, [3, 4], 4), splinterN: pick(s.splinterN, [3, 4], 3), vashN: pick(s.vashN, [6, 8, 10], 8) };
}
function send(ws, msg) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg)); }
function lobby(room) {
  for (const [i, s] of room.seats.entries()) if (s) send(s.ws, {
    t: 'lobby', code: room.code, seat: i, token: s.token, settings: room.settings,
    players: room.seats.map(x => x && { name: x.name, deck: x.deck, online: !!(x.ws && x.ws.readyState === 1) }),
    started: !!room.host, canStart: i === 0 && room.seats[0] && room.seats[1] && !room.host
  });
}
function startGame(room) {
  if (room.host) room.host.stop();
  const [a, b] = room.seats;
  const host = makeHost({
    decks: [a.deck, b.deck], names: [a.name, b.name], seats: ['human', 'human'], settings: room.settings,
    stepDelay: 250, aiDelay: 0,
    emit: (seat) => { const s = room.seats[seat]; if (s) send(s.ws, { t: 'view', v: host.view(seat) }); }
  });
  room.host = host; room.games++;
  lobby(room);
  host.start();
}
function touch(room) { room.seen = Date.now(); }
setInterval(() => { const now = Date.now(); for (const [c, r] of rooms) if (now - r.seen > 1000 * 60 * 60 * 3) { if (r.host) r.host.stop(); rooms.delete(c); } }, 60000);

wss.on('connection', (ws) => {
  let room = null, seat = -1;
  ws.on('message', async (raw) => {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.t === 'create') {
      const code = newCode();
      room = { code, seats: [{ name: clean(m.name, 20) || 'Spieler 1', deck: T.DECKS[m.deck] ? m.deck : 'trigun', token: token(), ws }, null], settings: rules(m.settings), host: null, games: 0, seen: Date.now() };
      rooms.set(code, room); seat = 0; lobby(room); return;
    }
    if (m.t === 'join') {
      const r = rooms.get(clean(m.code, 4).toUpperCase());
      if (!r) return send(ws, { t: 'error', msg: 'Diesen Raum gibt es nicht (mehr).' });
      if (r.seats[1] && r.seats[1].ws && r.seats[1].ws.readyState === 1) return send(ws, { t: 'error', msg: 'Der Raum ist schon voll.' });
      const deck = T.DECKS[m.deck] ? m.deck : (r.seats[0].deck === 'trigun' ? 'tmnt' : 'trigun');
      r.seats[1] = { name: clean(m.name, 20) || 'Spieler 2', deck, token: token(), ws };
      room = r; seat = 1; touch(r); lobby(r); return;
    }
    if (m.t === 'resume') {
      const r = rooms.get(clean(m.code, 4).toUpperCase());
      const i = r ? r.seats.findIndex(s => s && s.token === m.token) : -1;
      if (i < 0) return send(ws, { t: 'error', msg: 'Die Partie ist nicht mehr verfügbar.', gone: true });
      r.seats[i].ws = ws; room = r; seat = i; touch(r); lobby(r);
      if (r.host) send(ws, { t: 'view', v: r.host.view(i) });
      return;
    }
    if (!room) return;
    touch(room);
    if (m.t === 'start' || m.t === 'rematch') {
      if (!room.seats[0] || !room.seats[1]) return;
      if (m.t === 'start' && seat !== 0) return;
      if (m.t === 'rematch' && room.host && room.host.G && room.host.G.winner == null) return;
      return startGame(room);
    }
    if (m.t === 'settings' && seat === 0 && !room.host) { room.settings = rules(m.settings); return lobby(room); }
    if (m.t === 'deck' && !room.host && T.DECKS[m.deck]) { room.seats[seat].deck = m.deck; return lobby(room); }
    if (m.t === 'leave') { if (room.host) { room.host.stop(); room.host = null; } room.seats[seat] = null; lobby(room); if (!room.seats[0] && !room.seats[1]) rooms.delete(room.code); room = null; return; }
    if (room.host && ['answer', 'act', 'attack', 'phase'].includes(m.t)) await room.host.handle(seat, m);
  });
  ws.on('close', () => { if (room) lobby(room); });
});
// Verbindungen am Leben halten
setInterval(() => { for (const ws of wss.clients) send(ws, { t: 'ping' }); }, 25000);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`TCG-Beta läuft auf Port ${PORT}`));
