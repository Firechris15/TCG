// ===== TCG-Beta: Oberfläche =====
{
const T = window.TCG, AI = window.TCGAI, Host = window.TCGHost;
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

const SHORT = { vash: ['Vash', 'Typhoon'], splinter: ['Splinter', 'Master Splinter'], wolfwood: 'Wolfwood', legato: 'Legato', knives: 'Knives', monev: 'Monev', midvalley: 'Midvalley',
  raidei: 'Rai-Dei', caine: 'Caine', zazie: 'Zazie', meryl: 'Meryl', milly: 'Milly', rem: 'Rem', lovepeace: 'Love & Peace', kopfgeld: 'Kopfgeld', donut: 'Donut-Pause',
  rufghg: 'Ruf der GHG', lostjuly: 'Lost July', entwaffnen: 'Entwaffnen', ausweich: 'Ausweichrolle', versicherung: 'Versicherung', evakuierung: 'Evakuierung',
  totgeglaubt: 'Totgeglaubt', punisher: 'Punisher', revolver: 'Revolver', angelarm: 'Angel Arm', leo: 'Leonardo', raph: 'Raphael', donnie: 'Donatello', mikey: 'Michelangelo',
  april: 'April', casey: 'Casey', foot: 'Foot-Soldat', baxter: 'Baxter', bebop: 'Bebop & R.', shredder: 'Shredder', kanal: 'Kanalisation', dojo: 'Dojo',
  cowabunga: 'Cowabunga!', ninja: 'Ninja-Versch.', hinterhalt: 'Hinterhalt', familie: 'Familienbande', katanas: 'Katanas', sai: 'Sai', bostab: 'Bo-Stab',
  nunchaku: 'Nunchaku', hockey: 'Hockeyschläger', panzer: 'Panzer', wanderstab: 'Wanderstab', siegel: 'Siegel', teamangriff: 'Teamangriff', kanaldeckel: 'Kanaldeckel' };
const KINDNAME = { monster: 'Monster', spell: 'Zauber', trap: 'Falle', equip: 'Ausrüstung', boss: 'Boss' };
const short = (c) => { const s = SHORT[c.id]; return Array.isArray(s) ? s[c.side === 'back' ? 1 : 0] : (s || c.name); };
const imgName = (c) => c.kind === 'boss' ? `${c.id}-${c.side === 'back' ? 'hinten' : 'vorne'}` : c.id;
const isMon = (c) => c.kind === 'monster' || c.kind === 'boss';

// ---------- Einstellungen ----------
const DEF_SET = { mode: 'ai', deck: 'trigun', first: 'rnd', lp: 8000, special: 2, traps: 4, splinterN: 3, vashN: 8, sims: 100, speed: 'normal' };
let SET = Object.assign({}, DEF_SET, store.get('tcg-beta-set', {}));
if (!['online', 'ai', 'watch', 'sim'].includes(SET.mode)) SET.mode = 'ai';
if (![6, 8, 10].includes(SET.vashN)) SET.vashN = 8;
const saveSet = () => store.set('tcg-beta-set', SET);
const OPTS = [
  ['deck', 'Mein Deck', [['trigun', 'Trigun (Vash)'], ['tmnt', 'TMNT (Splinter)']], m => m === 'ai' || m === 'online'],
  ['first', 'Wer beginnt', [['rnd', 'Zufall'], ['me', 'Ich'], ['ai', 'KI']], m => m === 'ai'],
  ['lp', 'Lebenspunkte', [[4000, '4000'], [6000, '6000'], [8000, '8000']]],
  ['special', 'Sonderbeschwörungen pro Zug', [[1, '1'], [2, '2'], [3, '3'], [99, 'Unbegrenzt']]],
  ['traps', 'Fallenzonen', [[3, '3'], [4, '4']]],
  ['splinterN', 'Splinter-Verwandlung ab', [[3, '3 Turtles'], [4, '4 Turtles']]],
  ['vashN', 'Vash-Verwandlung ab', [[6, '6 Monster'], [8, '8 Monster'], [10, '10 Monster']]],
  ['sims', 'Partien in der Simulation', [[50, '50'], [100, '100'], [300, '300']], m => m === 'sim'],
  ['speed', 'Tempo der KI', [['slow', 'Langsam'], ['normal', 'Normal'], ['fast', 'Schnell']], m => m === 'ai' || m === 'watch']
];
const rules = () => ({ lp: SET.lp, special: SET.special, traps: SET.traps, splinterN: SET.splinterN, vashN: SET.vashN });
const aiDelay = () => ({ slow: 900, normal: 520, fast: 200 }[SET.speed] || 520);

function renderMenu() {
  for (const b of document.querySelectorAll('#modes button')) b.classList.toggle('on', b.dataset.mode === SET.mode);
  $('#opts').innerHTML = OPTS.filter(o => !o[3] || o[3](SET.mode)).map(([k, lab, vals]) => `<fieldset><legend>${lab}</legend><div class="seg">${vals.map(([v, t]) =>
    `<button type="button" data-k="${k}" data-v="${v}" class="${String(SET[k]) === String(v) ? 'on' : ''}">${t}</button>`).join('')}</div></fieldset>`).join('');
  $('#onlineBox').hidden = SET.mode !== 'online';
  $('#localGo').hidden = SET.mode === 'online';
  $('#startBtn').textContent = SET.mode === 'sim' ? 'Simulation starten' : SET.mode === 'watch' ? 'Partie ansehen' : 'Partie starten';
  $('#offlineNote').hidden = canOnline();
  $('#createBtn').disabled = $('#joinBtn').disabled = !canOnline();
}
$('#modes').addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (!b) return; SET.mode = b.dataset.mode; saveSet(); renderMenu(); });
$('#opts').addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (!b) return; const k = b.dataset.k, v = b.dataset.v; SET[k] = isNaN(+v) ? v : +v; saveSet(); renderMenu(); });
$('#resetSet').addEventListener('click', () => { const m = SET.mode; SET = Object.assign({}, DEF_SET, { mode: m }); saveSet(); renderMenu(); });
$('#startBtn').addEventListener('click', () => { if (SET.mode === 'sim') runSim(); else startLocal(SET.mode === 'watch'); });

const VIEWS = ['menu', 'lobby', 'game', 'sim', 'decks'];
function show(view) { for (const v of VIEWS) $('#' + v).hidden = v !== view; $('#nav').hidden = view === 'game' || view === 'lobby' || view === 'sim'; $('#toast').hidden = true; window.scrollTo(0, 0); }
$('#nav').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b) return; for (const x of document.querySelectorAll('#nav button')) x.classList.toggle('on', x === b); if (b.dataset.tab === 'decks') { renderDecks(); show('decks'); } else { show('menu'); renderMenu(); } });

// ---------- Sitzungen ----------
// S.sess: { kind: 'local'|'online', send(msg) }, S.v: aktuelle Ansicht
const S = { sess: null, v: null, attacker: null, promptId: null, logOpen: false, overShown: false, lastLog: 0, host: null };

function startLocal(watch) {
  stopLocal();
  const other = SET.deck === 'trigun' ? 'tmnt' : 'trigun';
  const decks = watch ? ['trigun', 'tmnt'] : [SET.deck, other];
  const first = watch ? null : SET.first === 'me' ? 0 : SET.first === 'ai' ? 1 : null;
  const host = Host.makeHost({ decks, names: watch ? ['Trigun-KI', 'TMNT-KI'] : ['Du', 'KI'], seats: watch ? ['ai', 'ai'] : ['human', 'ai'], settings: rules(), first,
    aiDelay: aiDelay(), stepDelay: 120, emit: (s) => { if (s === 0 && S.host === host) onView(host.view(0)); } });
  S.host = host; S.sess = { kind: watch ? 'watch' : 'local', send: (m) => host.handle(0, m) };
  resetGameUI(); show('game'); host.start();
}
function stopLocal() { if (S.host) { S.host.stop(); S.host = null; } }
function resetGameUI() { S.v = null; S.attacker = null; S.promptId = null; S.overShown = false; S.lastLog = 0; $('#logList').innerHTML = ''; closeSheet(); }
$('#quitBtn').addEventListener('click', () => {
  if (S.sess && S.sess.kind === 'online') { if (!confirmLeave()) return; Net.send({ t: 'leave' }); Net.forget(); }
  stopLocal(); S.sess = null; S.v = null; show('menu'); renderMenu();
});
function confirmLeave() { return S.v && S.v.winner != null ? true : (S.leaveArmed ? true : (S.leaveArmed = true, toast('Nochmal auf „Menü“ tippen, um die Online-Partie zu verlassen.'), setTimeout(() => S.leaveArmed = false, 3000), false)); }

// ---------- Online ----------
function canOnline() { return location.protocol.startsWith('http'); }
const Net = {
  ws: null, open: false, wantOpen: false, retry: 0,
  connect() {
    if (this.ws && this.ws.readyState <= 1) return;
    this.wantOpen = true;
    const ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws');
    this.ws = ws;
    ws.onopen = () => { this.open = true; this.retry = 0; const r = store.get('tcg-beta-room', null); if (r && S.wantResume) this.send({ t: 'resume', code: r.code, token: r.token }); (this.q || []).splice(0).forEach(m => this.send(m)); netMsg(''); };
    ws.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } onNet(m); };
    ws.onclose = () => { this.open = false; if (this.wantOpen) { netMsg('Verbindung unterbrochen, verbinde neu …'); S.wantResume = true; setTimeout(() => this.connect(), Math.min(8000, 800 * (++this.retry))); } };
  },
  send(m) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); else { (this.q = this.q || []).push(m); this.connect(); } },
  forget() { store.set('tcg-beta-room', null); S.wantResume = false; }
};
setInterval(() => { if (Net.ws && Net.ws.readyState === 1) Net.ws.send('{"t":"pong"}'); }, 30000);
function netMsg(t) { $('#netMsg').textContent = t; $('#lobMsg').textContent = t; }
function myName() { const n = $('#nameIn').value.trim(); store.set('tcg-beta-name', n); return n; }
$('#nameIn').value = store.get('tcg-beta-name', '');
$('#createBtn').addEventListener('click', () => { netMsg('Verbinde mit dem Server … beim ersten Aufruf kann das bis zu einer Minute dauern.'); S.wantResume = false; Net.send({ t: 'create', name: myName(), deck: SET.deck, settings: rules() }); });
$('#joinBtn').addEventListener('click', () => {
  const code = $('#codeIn').value.trim().toUpperCase(); if (code.length !== 4) { netMsg('Der Code hat 4 Zeichen.'); return; }
  netMsg('Verbinde …'); S.wantResume = false; Net.send({ t: 'join', code, name: myName() });
});
$('#lobStart').addEventListener('click', () => Net.send({ t: 'start' }));
$('#lobLeave').addEventListener('click', () => { Net.send({ t: 'leave' }); Net.forget(); show('menu'); renderMenu(); });
$('#lobDeck').addEventListener('click', e => { const b = e.target.closest('[data-deck]'); if (b) Net.send({ t: 'deck', deck: b.dataset.deck }); });
$('#copyLink').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('#lobLink').textContent); toast('Link kopiert'); } catch (e) { toast('Kopieren nicht möglich – Link bitte markieren.'); } });

function onNet(m) {
  if (m.t === 'ping') return;
  if (m.t === 'error') { netMsg(m.msg); if (m.gone) { Net.forget(); if (!$('#lobby').hidden || !$('#game').hidden) { show('menu'); renderMenu(); } } return; }
  if (m.t === 'lobby') {
    store.set('tcg-beta-room', { code: m.code, token: m.token }); S.wantResume = true;
    S.sess = { kind: 'online', send: (x) => Net.send(x) };
    if (!m.started) {
      if ($('#lobby').hidden) show('lobby');
      $('#lobCode').textContent = m.code;
      const link = location.origin + location.pathname + '?raum=' + m.code; $('#lobLink').textContent = link;
      $('#lobPlayers').innerHTML = m.players.map((p, i) => p ? `<li><span class="dot ${p.online ? 'on' : ''}"></span><b>${esc(p.name)}</b><span class="meta">${p.deck === 'trigun' ? 'Trigun' : 'TMNT'}${i === m.seat ? ' · du' : ''}</span></li>` : `<li><span class="dot"></span><span class="meta">Wartet auf Mitspieler …</span></li>`).join('');
      const mine = m.players[m.seat];
      $('#lobDeck').innerHTML = [['trigun', 'Trigun (Vash)'], ['tmnt', 'TMNT (Splinter)']].map(([d, t]) => `<button type="button" data-deck="${d}" class="${mine && mine.deck === d ? 'on' : ''}">${t}</button>`).join('');
      const r = m.settings; $('#lobRules').textContent = `Regeln: ${r.lp} LP · ${r.special >= 99 ? 'unbegrenzt' : r.special} Sonderbeschwörungen · ${r.traps} Fallenzonen · Splinter ab ${r.splinterN} Turtles · Vash ab ${r.vashN} Monstern`;
      $('#lobStart').hidden = !m.canStart;
      netMsg(m.seat === 0 ? (m.canStart ? 'Beide sind da. Du kannst starten.' : 'Warte, bis dein Freund beitritt.') : 'Warte, bis der Raum-Ersteller startet.');
    }
    return;
  }
  if (m.t === 'view') {
    if (!S.v || (m.v && S.v.turn > m.v.turn) || $('#game').hidden) { if ($('#game').hidden) { resetGameUI(); show('game'); } }
    if (S.v && S.v.winner != null && m.v.winner == null && m.v.turn <= 1) { resetGameUI(); }
    onView(m.v);
  }
}

// ---------- Spielfeld ----------
function onView(v) {
  if (!v) return;
  const prev = S.v; S.v = v;
  // Protokoll
  if (!prev || v.logLen !== S.lastLog) {
    const fresh = v.logLen - S.lastLog; const lines = v.log.slice(-Math.min(Math.max(fresh, 0), v.log.length));
    if (!prev || fresh < 0) { $('#logList').innerHTML = ''; v.log.forEach(addLog); } else lines.forEach(l => { addLog(l); if (/VERWANDLUNG|LETZTES GEFECHT|aktiviert die Falle|ANGEL ARM|Knives zerstört|betritt das Feld/.test(l)) toast(l); });
    S.lastLog = v.logLen;
  }
  if (S.attacker && !v.attackTargets.length) S.attacker = null;
  render();
  // Abfrage
  if (v.prompt && v.prompt.id !== S.promptId) openPrompt(v.prompt);
  else if (!v.prompt && S.promptId != null) { S.promptId = null; closeSheet(); }
  if (v.winner != null && v.winner !== -2 && !S.overShown) { S.overShown = true; setTimeout(gameOver, 500); }
}
function addLog(t) { const li = document.createElement('li'); li.textContent = t; if (t.startsWith('—')) li.className = 'turn'; const ul = $('#logList'); ul.appendChild(li); while (ul.children.length > 400) ul.firstChild.remove(); ul.scrollTop = ul.scrollHeight; }
let toastT = 0;
function toast(t) { const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, 2600); }

function cardHTML(c, o = {}) {
  if (!c) return `<div class="slot ${o.boss ? 'bslot' : ''}">${o.boss ? '<span>Boss</span>' : ''}</div>`;
  const back = c.hidden || (o.field && !c.faceUp) || o.back;
  const cls = ['card', back ? 'down' : 'pic', o.field && !o.flat && c.pos === 'def' && (c.hidden || isMon(c)) && !o.trap ? 'def' : '', o.sel ? 'sel' : '', o.target ? 'tgt' : '', o.can ? 'can' : ''].join(' ');
  if (back) return `<div class="${cls}" data-uid="${c.uid}"><div class="back"></div>${!c.hidden && c.name ? `<div class="peek">${esc(short(c))}</div>` : ''}</div>`;
  let st = '';
  if (o.field && isMon(c) && c.atk != null) st = `<div class="st"><b class="${c.atk > c.baseAtk ? 'up' : c.atk < c.baseAtk ? 'dn' : ''}">${c.atk}</b><b class="${c.def > c.baseDef ? 'up' : c.def < c.baseDef ? 'dn' : ''}">${c.def}</b></div>`;
  return `<div class="${cls}" data-uid="${c.uid}"><img src="cards/s/${imgName(c)}.webp" alt="${esc(c.name)}" loading="lazy" draggable="false">${st}
    ${c.equip ? `<div class="eq">+ ${esc(SHORT[c.equip.id] || c.equip.name)}</div>` : ''}${c.locked ? '<div class="lock">fest</div>' : ''}${o.count ? `<div class="cnt">${o.count}×</div>` : ''}</div>`;
}
function playerBar(pi) {
  const v = S.v, p = v.players[pi];
  const you = S.sess && S.sess.kind !== 'watch' && pi === v.me;
  return `<div class="pbar ${v.cur === pi && v.winner == null ? 'act' : ''}">
    <div class="who"><b>${you ? 'Du' : esc(p.label)}</b><span>${esc(p.deckName)}</span></div>
    <div class="lp ${p.last ? 'last' : ''}">${p.last ? 'Letztes Gefecht' : p.lp + ' LP'}</div>
    <div class="cnt"><span>Hand ${p.handCount}</span><span>Deck ${p.deckCount}</span><button type="button" class="lnk" data-grave="${pi}">Friedhof ${p.grave.length}</button>
    <button type="button" class="lnk" data-bossinfo="${pi}">Boss: ${p.bossOn ? 'Feld' : 'wartet'}</button></div></div>`;
}
function rows(pi, top) {
  const v = S.v, p = v.players[pi];
  const targets = S.attacker && pi !== v.me ? v.attackTargets : [];
  const can = new Set(v.actions.map(a => a.uid));
  const mon = (c, boss) => cardHTML(c, { field: true, boss, target: c && targets.includes(c.uid), sel: c && S.attacker === c.uid, can: c && can.has(c.uid) });
  const mrow = `<div class="frow">${mon(p.bossOn ? p.boss : null, true)}${p.mz.map(c => mon(c)).join('')}</div>`;
  const trow = `<div class="frow trow"><div class="slot info"><span>${p.tz.filter(Boolean).length}/${p.tz.length} Fallen</span></div>${p.tz.map(c => c ? cardHTML(c, { back: true, field: true, trap: true }) : '<div class="slot"></div>').join('')}${p.tz.length < 4 ? '<div class="slot gone"></div>' : ''}</div>`;
  return top ? trow + mrow : mrow + trow;
}
const PHASE = { draw: 'Ziehphase', main1: 'Hauptphase 1', battle: 'Kampfphase', main2: 'Hauptphase 2', end: 'Endphase' };
function controls() {
  const v = S.v; if (v.winner != null) return `<div class="ph">Partie beendet</div><div class="btns"><button type="button" class="pri" data-act="over">Ergebnis</button></div>`;
  const who = S.sess.kind !== 'watch' && v.cur === v.me ? 'Du' : esc(v.players[v.cur].label);
  if (!v.canAct) {
    let w = '';
    if (S.sess.kind === 'online') { if (v.waitingFor != null) w = 'Dein Gegner entscheidet gerade …'; else if (v.cur !== v.me) w = 'Gegner ist am Zug …'; }
    return `<div class="ph">Zug ${v.turn} · ${who} · ${PHASE[v.phase] || ''}</div>${w ? `<div class="wait">${w}</div>` : ''}`;
  }
  let b = '';
  if (S.attacker) {
    const at = findView(S.attacker);
    b = `<div class="hint">Ziel für ${esc(at ? short(at) : 'den Angreifer')} wählen</div>${v.attackTargets[0] === 'direct' ? '<button type="button" class="pri" data-act="direct">Direkt angreifen</button>' : ''}<button type="button" data-act="cancel">Abbrechen</button>`;
  } else if (v.phase === 'main1') b = `${v.turn > 1 ? '<button type="button" class="pri" data-act="battle">Zur Kampfphase</button>' : ''}<button type="button" data-act="end">Zug beenden</button>`;
  else if (v.phase === 'battle') b = `<button type="button" class="pri" data-act="main2">${v.endBattle ? 'Weiter' : 'Kampf beenden'}</button>`;
  else if (v.phase === 'main2') b = `<button type="button" class="pri" data-act="end">Zug beenden</button>`;
  return `<div class="ph">Zug ${v.turn} · Du · ${PHASE[v.phase]}</div><div class="btns">${b}</div>`;
}
function render() {
  const v = S.v; if (!v || $('#game').hidden) return;
  const me = v.me, opp = 1 - me;
  $('#oppBar').innerHTML = playerBar(opp);
  $('#oppRows').innerHTML = rows(opp, true);
  $('#meRows').innerHTML = rows(me, false);
  $('#meBar').innerHTML = playerBar(me);
  $('#ctl').innerHTML = controls();
  $('#ticker').textContent = v.log.slice(-2).join('  ·  ');
  const can = new Set(v.actions.map(a => a.uid));
  $('#hand').innerHTML = S.sess.kind === 'watch'
    ? `<div class="empty">${esc(v.players[0].label)}: ${v.players[0].handCount} Handkarten · ${esc(v.players[1].label)}: ${v.players[1].handCount} Handkarten</div>`
    : (v.hand.map(c => cardHTML(c, { can: can.has(c.uid) })).join('') || '<div class="empty">Keine Handkarten</div>');
}
function findView(uid) {
  const v = S.v; if (!v) return null;
  for (const c of v.hand) if (c.uid === uid) return c;
  for (const p of v.players) {
    if (p.boss && p.boss.uid === uid) return p.boss;
    for (const z of [p.mz, p.tz, p.grave]) for (const c of z) if (c && c.uid === uid) return c;
    for (const m of [...p.mz, p.bossOn ? p.boss : null]) if (m && m.equip && m.equip.uid === uid) return Object.assign({ kind: 'equip', side: 'front', text: m.equip.text }, m.equip);
  }
  if (v.prompt) for (const c of [...v.prompt.cards, ...v.prompt.options]) if (c.uid === uid) return c;
  return null;
}

$('#game').addEventListener('click', e => {
  const v = S.v; if (!v) return;
  const gb = e.target.closest('[data-grave]'); if (gb) return showGrave(+gb.dataset.grave);
  const bi = e.target.closest('[data-bossinfo]'); if (bi) return showDetail(v.players[+bi.dataset.bossinfo].boss, []);
  const act = e.target.closest('[data-act]');
  if (act) {
    const a = act.dataset.act;
    if (a === 'over') return gameOver();
    if (!v.canAct) return;
    if (a === 'battle') S.sess.send({ t: 'phase', p: 'battle' });
    else if (a === 'main2') { S.attacker = null; S.sess.send({ t: 'phase', p: 'main2' }); }
    else if (a === 'end') { S.attacker = null; S.sess.send({ t: 'phase', p: 'end' }); }
    else if (a === 'cancel') S.attacker = null;
    else if (a === 'direct' && S.attacker) { const at = S.attacker; S.attacker = null; S.sess.send({ t: 'attack', a: at, target: 'direct' }); }
    return render();
  }
  const el = e.target.closest('.card'); if (!el) return;
  const uid = +el.dataset.uid;
  if (S.attacker && v.attackTargets.includes(uid)) { const at = S.attacker; S.attacker = null; S.sess.send({ t: 'attack', a: at, target: uid }); return render(); }
  const c = findView(uid);
  if (!c || c.hidden) return showDetail(null, [], 'Verdeckte Karte des Gegners');
  showDetail(c, v.actions.filter(a => a.uid === uid));
});

// ---------- Blätter ----------
function sheet(html, onClick, kind) { const el = $('#sheet'); el.innerHTML = `<div class="sh">${html}</div>`; el.hidden = false; el.onclick = onClick; el.dataset.kind = kind || ''; }
function closeSheet() { const el = $('#sheet'); el.hidden = true; el.innerHTML = ''; el.onclick = null; el.dataset.kind = ''; }
function detailHTML(c) {
  const v = S.v;
  let imgs;
  if (c.kind === 'boss') imgs = ['vorne', 'hinten'].map(s => `<img class="bigimg ${((c.side === 'back') === (s === 'hinten')) ? 'cur' : 'other'}" src="cards/${c.id}-${s}.webp" alt="">`).join('');
  else imgs = `<img class="bigimg" src="cards/${c.id}.webp" alt="${esc(c.name)}">`;
  const rule = c.kind === 'boss' && v ? `<p class="meta">Regel dieser Partie: ${c.id === 'vash' ? `Verwandlung ab ${v.settings.vashN} Monstern in den Friedhöfen` : `Verwandlung ab ${v.settings.splinterN} Turtles (Feld oder Friedhof)`}</p>` : '';
  return `<div class="bigwrap">${imgs}</div>
    ${c.onField && isMon(c) ? `<p class="meta">Aktuell: ATK ${c.atk} · DEF ${c.def} · ${c.pos === 'def' ? 'Verteidigung' : 'Angriff'}${c.faceUp ? '' : ' · verdeckt'}</p>` : ''}
    ${c.equip ? `<p class="meta">Ausrüstung: ${esc(c.equip.name)} – ${esc(c.equip.text)}</p>` : ''}${rule}`;
}
function showDetail(c, acts, msg) {
  const btn = acts.map((a, i) => `<button type="button" class="pri" data-i="${i}">${esc(a.label)}</button>`).join('');
  sheet(`${c ? detailHTML(c) : `<p>${esc(msg || '')}</p>`}<div class="btns">${btn}<button type="button" data-x>Schließen</button></div>`, e => {
    if (e.target.closest('[data-x]') || e.target.id === 'sheet') return closeSheet();
    const b = e.target.closest('[data-i]'); if (!b) return;
    const a = acts[+b.dataset.i]; closeSheet();
    if (a.attack) { S.attacker = a.uid; render(); return; }
    S.sess.send({ t: 'act', i: a.i });
  }, 'detail');
}
function showGrave(pi) {
  const g = S.v.players[pi].grave;
  sheet(`<h3>Friedhof (${g.length})</h3><div class="pick">${g.map(c => cardHTML(c)).join('') || '<p>Leer</p>'}</div><div class="btns"><button type="button" data-x>Schließen</button></div>`, e => {
    if (e.target.closest('[data-x]') || e.target.id === 'sheet') return closeSheet();
    const el = e.target.closest('.card'); if (el) { const c = g.find(x => x.uid === +el.dataset.uid); if (c) showDetail(c, []); }
  }, 'grave');
}
function openPrompt(p) {
  S.promptId = p.id;
  const answer = (value) => { S.promptId = p.id; closeSheet(); S.sess.send({ t: 'answer', id: p.id, value }); };
  if (p.type === 'yesno') {
    sheet(`<h3>Entscheidung</h3><p>${esc(p.text)}</p>${p.card ? `<div class="pick">${cardHTML(p.card)}</div>` : ''}<div class="btns"><button type="button" class="pri" data-y>Ja</button><button type="button" data-n>Nein</button></div>`, e => {
      if (e.target.closest('[data-y]')) answer(true); else if (e.target.closest('[data-n]')) answer(false);
    }, 'prompt');
  } else if (p.type === 'reaction') {
    sheet(`<h3>Reaktion möglich</h3><p>${esc(p.ev)}</p><div class="pick">${p.options.map(c => cardHTML(c)).join('')}</div><p class="meta">Tippe eine Falle an, um sie zu aktivieren.</p><div class="btns"><button type="button" data-n>Nicht reagieren</button></div>`, e => {
      if (e.target.closest('[data-n]')) return answer(null);
      const el = e.target.closest('.card'); if (el) answer(+el.dataset.uid);
    }, 'prompt');
  } else if (p.type === 'pick') {
    const chosen = new Set();
    const draw = () => sheet(`<h3>${esc(p.text)}</h3><p class="meta">Wähle ${p.min === p.max ? p.min : p.min + '–' + p.max}.</p><div class="pick">${p.cards.map((c, i) =>
      cardHTML(c, { sel: chosen.has(c.uid), field: !!c.onField || c.hidden, flat: true }).replace('class="card', `data-pi="${i}" class="card`)).join('')}</div>
      <div class="btns"><button type="button" class="pri" data-ok ${chosen.size >= p.min ? '' : 'disabled'}>Bestätigen</button></div>`, e => {
      if (e.target.closest('[data-ok]') && chosen.size >= p.min) return answer([...chosen]);
      const el = e.target.closest('[data-pi]'); if (!el) return;
      const c = p.cards[+el.dataset.pi];
      if (chosen.has(c.uid)) chosen.delete(c.uid); else { if (chosen.size >= p.max) chosen.delete([...chosen][0]); chosen.add(c.uid); }
      if (p.max === 1 && p.cards.length === 1 && chosen.size === 1) return answer([...chosen]);
      draw();
    }, 'prompt');
    draw();
  }
}
function gameOver() {
  const v = S.v; if (!v) return;
  const w = v.winner, watch = S.sess.kind === 'watch';
  const title = w === -1 ? 'Unentschieden' : watch ? `${v.players[w].label} gewinnt` : (w === v.me ? 'Sieg!' : 'Niederlage');
  sheet(`<h3>${esc(title)}</h3><p>${esc(v.endReason)} · ${v.turn} Züge</p><div class="btns"><button type="button" class="pri" data-again>${S.sess.kind === 'online' ? 'Revanche' : 'Nochmal'}</button><button type="button" data-menu>Zum Menü</button><button type="button" data-log>Protokoll</button><button type="button" data-x>Feld ansehen</button></div>`, e => {
    if (e.target.closest('[data-again]')) { closeSheet(); if (S.sess.kind === 'online') { S.overShown = false; Net.send({ t: 'rematch' }); toast('Revanche angefragt'); } else startLocal(watch); }
    else if (e.target.closest('[data-menu]')) { closeSheet(); if (S.sess.kind === 'online') { Net.send({ t: 'leave' }); Net.forget(); } stopLocal(); S.sess = null; show('menu'); renderMenu(); }
    else if (e.target.closest('[data-log]')) { closeSheet(); toggleLog(true); }
    else if (e.target.closest('[data-x]')) closeSheet();
  }, 'over');
}
function toggleLog(force) { S.logOpen = force ?? !S.logOpen; $('#log').hidden = !S.logOpen; $('#logBtn').textContent = S.logOpen ? 'Protokoll schließen' : 'Protokoll'; }
$('#logBtn').addEventListener('click', () => toggleLog());

// ---------- Deck-Ansicht ----------
let deckTab = 'trigun';
function cardStub(id, side) {
  const d = T.C[id]; const s = d.kind === 'boss' ? d[side] : d;
  return { uid: 0, id, side: side || 'front', kind: d.kind, name: s.name, text: s.text, level: s.level, atk: s.atk, def: s.def };
}
function renderDecks() {
  $('#deckSel').innerHTML = Object.entries(T.DECKS).map(([k, d]) => `<button type="button" data-d="${k}" class="${k === deckTab ? 'on' : ''}">${d.name}</button>`).join('');
  const dk = T.DECKS[deckTab];
  const groups = [['Boss', 'boss'], ['Monster', 'monster'], ['Zauber', 'spell'], ['Fallen', 'trap'], ['Ausrüstung', 'equip']];
  let html = '';
  for (const [label, kind] of groups) {
    let items;
    if (kind === 'boss') items = [['front', 1], ['back', 1]].map(([s]) => ({ c: cardStub(dk.boss, s), n: 0 }));
    else items = dk.list.filter(([id]) => T.C[id].kind === kind).map(([id, n]) => ({ c: cardStub(id), n }));
    const total = items.reduce((a, b) => a + b.n, 0);
    html += `<h2>${label}${kind === 'boss' ? '' : ` (${total})`}</h2><div class="dgrid">${items.map(({ c, n }) => cardHTML(c, { count: n }).replace('data-uid="0"', `data-id="${c.id}" data-side="${c.side}"`)).join('')}</div>`;
  }
  $('#deckList').innerHTML = html;
}
$('#deckSel').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; deckTab = b.dataset.d; renderDecks(); });
$('#deckList').addEventListener('click', e => { const el = e.target.closest('[data-id]'); if (!el) return; const c = cardStub(el.dataset.id, el.dataset.side);
  sheet(`${detailHTML(c)}<p class="meta">${esc(KINDNAME[c.kind])}${isMon(c) ? ` · Stufe ${c.level} · ATK ${c.atk} · DEF ${c.def}` : ''}</p><p>${esc(String(c.text).replace('{N}', SET.splinterN).replace('{V}', SET.vashN))}</p><div class="btns"><button type="button" data-x>Schließen</button></div>`,
    ev => { if (ev.target.closest('[data-x]') || ev.target.id === 'sheet') closeSheet(); }, 'detail'); });

// ---------- Simulation ----------
async function runSim() {
  show('sim'); S.simStop = false;
  const N = SET.sims, res = { trigun: 0, tmnt: 0, draw: 0 }, turns = [], st = { boss: { trigun: 0, tmnt: 0 }, flip: { trigun: 0, tmnt: 0 }, last: { trigun: 0, tmnt: 0 } };
  const rl = `Regeln: ${SET.lp} LP · ${SET.special >= 99 ? 'unbegrenzt' : SET.special} Sonderbeschwörungen · ${SET.traps} Fallenzonen · Splinter ab ${SET.splinterN} Turtles · Vash ab ${SET.vashN} Monstern`;
  $('#simOut').innerHTML = `<p class="meta">${rl}</p><div class="bar"><i id="simProg"></i></div><p id="simTxt">Starte …</p>`;
  for (let g = 0; g < N && !S.simStop; g++) {
    const decks = g % 2 ? ['trigun', 'tmnt'] : ['tmnt', 'trigun'];
    const G = T.newGame({ decks, ctrl: [AI.makeAI(), AI.makeAI()], settings: rules(), seed: (Math.random() * 4e9) >>> 0 });
    try { await T.runGame(G); } catch (e) { console.error(e); continue; }
    if (G.winner === -1) res.draw++; else res[G.P[G.winner].deckId]++;
    turns.push(G.turn);
    for (const k of ['boss', 'flip', 'last']) for (const i of [0, 1]) if (G.stats[k][i]) st[k][G.P[i].deckId]++;
    if (g % 5 === 4 || g === N - 1) { $('#simProg').style.width = ((g + 1) / N * 100) + '%'; $('#simTxt').textContent = `${g + 1} von ${N} Partien`; await new Promise(r => setTimeout(r, 0)); }
  }
  if (S.simStop) return;
  turns.sort((a, b) => a - b); const n = turns.length || 1, pct = x => Math.round(x / n * 100);
  const bars = [['Trigun', res.trigun, 'tri'], ['TMNT', res.tmnt, 'tmn'], ['Unentschieden', res.draw, 'drw']].map(([l, v, c]) => `<div class="wr"><span>${l}</span><div class="wb"><i class="${c}" style="width:${pct(v)}%"></i></div><b>${pct(v)} %</b></div>`).join('');
  const row = (l, k) => `<tr><td>${l}</td><td>${pct(st[k].trigun)} %</td><td>${pct(st[k].tmnt)} %</td></tr>`;
  $('#simOut').innerHTML = `<p class="meta">${n} Partien · ${rl}</p><h3>Siegquote</h3>${bars}
    <h3>Ablauf</h3><table><thead><tr><th>In wie vielen Partien …</th><th>Trigun</th><th>TMNT</th></tr></thead><tbody>${row('Boss per Siegel beschworen', 'boss')}${row('Boss verwandelt', 'flip')}${row('Letztes Gefecht erreicht', 'last')}</tbody></table>
    <p>Mittlere Partielänge: <b>${turns[turns.length >> 1] || 0} Züge</b> (beide Spieler zusammen).</p>
    <p class="meta">Beide Seiten spielt dieselbe einfache KI. Die Zahlen zeigen Tendenzen, keine endgültige Balance.</p>`;
}
$('#simBack').addEventListener('click', () => { S.simStop = true; show('menu'); renderMenu(); });

// ---------- Start ----------
const qp = new URLSearchParams(location.search).get('raum');
if (qp) { SET.mode = 'online'; $('#codeIn').value = qp.toUpperCase().slice(0, 4); }
renderMenu(); show('menu');
const saved = store.get('tcg-beta-room', null);
if (canOnline() && saved && (!qp || saved.code === qp.toUpperCase())) { S.wantResume = true; Net.connect(); }
}
