// ===== Spiel-Host: führt eine Partie und erzeugt die Ansicht für jeden Sitz =====
// Läuft auf dem Server (Online) und im Browser (gegen KI, Zuschauen).
(function (root) {
'use strict';
const NODE = typeof module !== 'undefined' && module.exports;
const T = NODE ? require('./engine.js') : root.TCG;
const AI = NODE ? require('./ai.js') : root.TCGAI;

function makeHost(opts) {
  // opts: { decks:[a,b], names:[a,b], seats:['human'|'ai', …], settings, first, emit(seat), aiDelay, stepDelay }
  const H = { G: null, pending: [null, null], turnRes: [null, null], busy: false, reqId: 0, acts: [[], []], stopped: false, error: null };
  const human = (i) => ({
    isAI: false,
    choose(G, pi, req) { return new Promise(res => { H.pending[i] = { id: ++H.reqId, req, res }; notify(); }); },
    takeTurn(G, pi) { return new Promise(res => { H.turnRes[i] = res; notify(); }); }
  });
  const ctrl = opts.seats.map((s, i) => s === 'ai' ? AI.makeAI() : human(i));
  let queued = false;
  function notify() {
    if (H.G && H.G.winner != null) for (const s of [0, 1]) if (H.turnRes[s]) { const r = H.turnRes[s]; H.turnRes[s] = null; r(); }
    if (queued || H.stopped) return; queued = true; Promise.resolve().then(() => { queued = false; if (!H.stopped) for (const s of [0, 1]) opts.emit(s); }); }

  H.start = async () => {
    const G = T.newGame({ decks: opts.decks, ctrl, names: opts.names, settings: opts.settings, first: opts.first });
    H.G = G;
    G.onChange = notify;
    G.sleep = () => new Promise(r => setTimeout(r, G.ctrl[G.cur].isAI ? (opts.aiDelay ?? 500) : (opts.stepDelay ?? 120)));
    notify();
    try { await T.runGame(G); } catch (e) { if (!H.stopped) { H.error = String(e && e.message || e); if (typeof console !== 'undefined') console.error(e); } }
    notify();
  };
  H.stop = () => {
    H.stopped = true;
    if (H.G) { if (H.G.winner == null) H.G.winner = -2; H.G.onChange = null; H.G.onLog = null; }
    for (const s of [0, 1]) {
      if (H.pending[s]) { const p = H.pending[s]; H.pending[s] = null; p.res(null); }
      if (H.turnRes[s]) { const r = H.turnRes[s]; H.turnRes[s] = null; r(); }
    }
  };
  function canAct(seat) { const G = H.G; return !!(G && G.winner == null && G.cur === seat && H.turnRes[seat] && !H.busy && !H.pending[0] && !H.pending[1]); }
  function findCard(uid) {
    const G = H.G;
    for (const p of G.P) {
      if (p.boss.uid === uid) return p.boss;
      for (const z of [p.hand, p.mz, p.tz, p.grave, p.deck]) for (const c of z) if (c && c.uid === uid) return c;
      for (const m of [...p.mz, p.bossOn ? p.boss : null]) if (m && m.equip && m.equip.uid === uid) return m.equip;
    }
    return null;
  }
  async function guarded(fn) { H.busy = true; notify(); try { await fn(); } catch (e) { if (!H.stopped) { H.error = String(e && e.message || e); console.error(e); } } H.busy = false; notify(); }

  H.handle = async (seat, msg) => {
    const G = H.G; if (!G || H.stopped) return;
    if (msg.t === 'answer') {
      const p = H.pending[seat]; if (!p || p.id !== msg.id) return;
      const req = p.req; let val;
      if (req.type === 'yesno') val = !!msg.value;
      else if (req.type === 'reaction') { val = msg.value == null ? null : req.options.find(o => o.uid === msg.value) || null; }
      else if (req.type === 'pick') {
        const uids = Array.isArray(msg.value) ? msg.value : [];
        val = [...new Set(uids)].map(u => req.cards.find(c => c.uid === u)).filter(Boolean);
        if (val.length < req.min || val.length > req.max) return;
      }
      H.pending[seat] = null; p.res(val); notify(); return;
    }
    if (!canAct(seat)) return;
    if (msg.t === 'act') { const a = H.acts[seat][msg.i]; if (!a || a.attack) return; await guarded(() => a.run()); }
    else if (msg.t === 'attack') {
      const a = findCard(msg.a); const tgt = msg.target === 'direct' ? 'direct' : findCard(msg.target);
      if (!a || !tgt) return; await guarded(() => T.attack(G, seat, a, tgt));
    } else if (msg.t === 'phase') {
      if (msg.p === 'battle') T.toBattle(G);
      else if (msg.p === 'main2') T.toMain2(G);
      else if (msg.p === 'end') { const r = H.turnRes[seat]; H.turnRes[seat] = null; r && r(); }
      notify();
    }
  };

  // ---------- Ansicht für einen Sitz (verdeckte Infos gefiltert) ----------
  function cv(c, ctx, seat) {
    if (!c) return null;
    const G = H.G;
    const own = c.ctrl === seat || (ctx === 'hand' && c.owner === seat);
    if ((ctx === 'trap' && !own) || (ctx === 'field' && !c.faceUp && !own) || ctx === 'secret') return { uid: c.uid, hidden: true, pos: c.pos };
    const d = T.D(c), kind = T.C[c.id].kind;
    const v = { uid: c.uid, id: c.id, side: c.side || 'front', kind, name: d.name, level: d.level || 0, attr: d.attr || '', type: d.type || '', text: d.text,
      baseAtk: d.atk, baseDef: d.def, faceUp: ctx === 'trap' ? false : (ctx === 'field' ? c.faceUp : true), pos: c.pos, ctrl: c.ctrl, locked: !!c.lockedBy };
    if (kind === 'boss') { const b = T.C[c.id]; v.front = b.front; v.back = b.back; }
    if (ctx === 'field' && T.isMon(c)) { v.atk = T.atkOf(G, c); v.def = T.defOf(G, c); v.onField = true; }
    if (c.equip) v.equip = { uid: c.equip.uid, id: c.equip.id, name: T.nameOf(c.equip), text: T.C[c.equip.id].text };
    return v;
  }
  function ctxOf(c) {
    const G = H.G;
    for (const p of G.P) {
      if (p.mz.includes(c) || (p.bossOn && p.boss === c)) return 'field';
      if (p.tz.includes(c)) return 'trap';
      if (p.hand.includes(c)) return 'hand';
    }
    return 'open';
  }
  function evText(ev, seat) {
    const N = c => c.faceUp ? T.nameOf(c) : 'dein verdecktes Monster';
    if (ev.type === 'attack') return `${T.nameOf(ev.attacker)} (ATK ${T.atkOf(H.G, ev.attacker)}) greift ${ev.target ? N(ev.target) : 'dich direkt'} an.`;
    if (ev.type === 'damage') return `Du würdest ${ev.amount} Kampfschaden erleiden.`;
    if (ev.type === 'destroyEffect') return `${ev.name} würde Monster zerstören.`;
    if (ev.type === 'summon') return `Der Gegner hat ${T.nameOf(ev.card)} beschworen.`;
    if (ev.type === 'destroyed') return `${T.nameOf(ev.card)} wurde zerstört.`;
    return '';
  }
  H.view = (seat) => {
    const G = H.G; if (!G) return null;
    const me = seat;
    const players = G.P.map((p, i) => ({
      label: p.label, deckId: p.deckId, deckName: p.deckName, lp: p.lp, last: p.last, handCount: p.hand.length, deckCount: p.deck.length,
      grave: p.grave.map(c => cv(c, 'open', me)), mz: p.mz.map(c => cv(c, 'field', me)), tz: p.tz.map(c => cv(c, 'trap', me)),
      boss: cv(p.boss, p.bossOn ? 'field' : 'open', me), bossOn: p.bossOn, seat: opts.seats[i]
    }));
    const can = canAct(me) && opts.seats[me] === 'human';
    H.acts[me] = can ? T.actions(G, me) : [];
    const actions = H.acts[me].map((a, i) => ({ i, uid: a.card.uid, label: a.label, attack: !!a.attack }));
    let prompt = null;
    const p = H.pending[me];
    if (p) {
      const r = p.req;
      prompt = { id: p.id, type: r.type, key: r.key || '', text: r.text || '', min: r.min, max: r.max, hidden: !!r.hidden,
        cards: (r.cards || []).map(c => r.hidden ? { uid: c.uid, hidden: true } : cv(c, ctxOf(c) === 'trap' ? 'open' : ctxOf(c) === 'field' ? 'field' : 'open', me)),
        options: (r.options || []).map(c => cv(c, 'open', me)), ev: r.ev ? evText(r.ev, me) : '', card: r.card ? cv(r.card, 'open', me) : null };
    }
    return {
      me, seats: opts.seats, turn: G.turn, cur: G.cur, phase: G.phase, winner: G.winner, endReason: G.endReason, endBattle: !!G.endBattle,
      settings: G.set, players, hand: G.P[me].hand.map(c => cv(c, 'hand', me)), log: G.log.slice(-80), logLen: G.log.length,
      canAct: can, busy: H.busy, actions, attackTargets: can && G.phase === 'battle' ? T.attackTargets(G, me).map(t => t === 'direct' ? 'direct' : t.uid) : [],
      prompt, waitingFor: H.pending[1 - me] ? 1 - me : null, error: H.error
    };
  };
  return H;
}
const API = { makeHost };
if (NODE) module.exports = API; else root.TCGHost = API;
})(typeof window !== 'undefined' ? window : globalThis);
