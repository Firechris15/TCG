// ===== TCG-Prototyp: Computer-Gegner =====
(function (root) {
'use strict';
const T = (typeof module !== 'undefined' && module.exports) ? require('./engine.js') : root.TCG;

const VAL = { siegel: 900, knives: 850, wolfwood: 800, shredder: 800, legato: 750, bebop: 700, raidei: 650, leo: 700, april: 680, donnie: 650,
  raph: 640, mikey: 600, meryl: 600, monev: 560, milly: 550, casey: 520, zazie: 500, midvalley: 480, rem: 520, baxter: 450, caine: 400, foot: 300,
  lovepeace: 650, kopfgeld: 600, dojo: 650, kanal: 600, pizza: 500, donut: 450, rufghg: 400, lostjuly: 350, cowabunga: 350,
  ausweich: 600, kanaldeckel: 650, teamangriff: 700, entwaffnen: 550, rauch: 500, ninja: 550, versicherung: 500, evakuierung: 450, totgeglaubt: 400, hinterhalt: 400, familie: 350,
  angelarm: 800, wanderstab: 600, punisher: 600, katanas: 600, sai: 550, nunchaku: 500, revolver: 500, hockey: 450, bostab: 500, panzer: 450 };
const SIG = { punisher: 'wolfwood', katanas: 'leo', sai: 'raph', bostab: 'donnie', nunchaku: 'mikey', hockey: 'casey' };

function val(G, pi, c) { let v = VAL[c.id] || 300; if (c.id === 'siegel' && G.P[pi].bossOn) v = 150; return v; }
function oppMax(G, pi) { let m = 0; for (const c of T.fieldMons(G, T.opp(pi))) { const v = c.faceUp ? (c.pos === 'atk' ? T.atkOf(G, c) : T.defOf(G, c)) : 1500; if (v > m) m = v; } return m; }
function myMax(G, pi) { let m = 0; for (const c of T.faceUpMons(G, pi)) if (c.pos === 'atk') m = Math.max(m, T.atkOf(G, c)); return m; }

function bestNormal(G, pi) {
  const p = G.P[pi]; let best = null;
  const fod = p.mz.filter(Boolean).map(c => (c.faceUp ? T.atkOf(G, c) : 600) + T.levelOf(c) * 50).sort((a, b) => a - b);
  const om = oppMax(G, pi), oppHas = T.fieldMons(G, T.opp(pi)).length > 0;
  for (const m of p.hand) {
    if (!T.canNormal(G, pi, m)) continue;
    const need = T.tributesFor(T.levelOf(m)); const atk = T.D(m).atk;
    let v, mode;
    if (need) {
      const cost = fod.slice(0, need).reduce((a, b) => a + b, 0) * 0.7;
      v = atk - cost; mode = 'Beschwören';
      if (m.id === 'knives') { const oc = T.fieldMons(G, T.opp(pi)).filter(x => !x.isBoss && !T.hasTag(x, 'ghg')).length; const mc = T.fieldMons(G, pi).filter(x => !x.isBoss && !T.hasTag(x, 'ghg')).length - need; v += (oc - mc) * 500; }
      if (m.id === 'shredder') v += 600;
      if (v < 300) continue;
      v += 400;
    } else {
      v = 500 + atk / 10;
      if (m.id === 'leo' && p.hand.some(x => T.hasTag(x, 'turtle') && x.id !== 'leo')) v += 300;
      if (['april', 'donnie', 'meryl'].includes(m.id)) v += 250;
      if (m.id === 'foot' && p.hand.filter(x => x.id === 'foot').length > 1) v += 200;
      if (m.id === 'mikey' && T.faceUpMons(G, pi).some(x => T.hasTag(x, 'turtle'))) v += 150;
      mode = (atk >= om || !oppHas) ? 'Beschwören' : 'Verdeckt setzen';
      if (['meryl', 'april', 'donnie', 'leo', 'foot', 'mikey'].includes(m.id)) mode = 'Beschwören';
      if (m.id === 'rem') { mode = 'Verdeckt setzen'; v = 560; }
      if (G.phase === 'main2' && atk < om) mode = 'Verdeckt setzen';
    }
    if (!best || v > best.v) best = { m, v, mode };
  }
  return best;
}

function score(G, pi, a) {
  const p = G.P[pi], c = a.card, id = c.id, L = a.label, main1 = G.phase === 'main1';
  const oppMons = T.fieldMons(G, T.opp(pi));
  if (L === 'Verwandeln') return 1000;
  if (L === 'Beschwören' || L === 'Verdeckt setzen') { const b = bestNormal(G, pi); return b && b.m === c && b.mode === L ? b.v : 0; }
  if (L === 'Falle setzen') return main1 ? 200 : 260;
  if (L === 'Aufdecken (Flippbeschwörung)') return id === 'rem' ? 600 : (T.D(c).atk >= oppMax(G, pi) && main1 ? 400 : 0);
  if (L === 'In Angriff') return main1 && T.atkOf(G, c) > oppMax(G, pi) ? 300 : 0;
  if (L === 'In Verteidigung') return !main1 && !c.isBoss && oppMons.length && T.atkOf(G, c) < oppMax(G, pi) && T.defOf(G, c) > T.atkOf(G, c) ? 250 : 0;
  if (L === 'Ausrüsten') return id === 'angelarm' || id === 'wanderstab' ? 800 : (T.equipTargets(G, pi, c).some(m => m.id === SIG[id]) ? 600 : 450);
  if (L === 'Abwerfen & 1 ziehen') return 300;
  if (L === 'Legato: Monster festhalten') return oppMons.some(x => x.faceUp && x.pos === 'atk' && T.atkOf(G, x) >= myMax(G, pi)) ? 520 : 200;
  if (L === 'Caine: 400 Schaden') return 420;
  if (L === 'Baxter: Falle zerstören') return p.hand.filter(x => T.C[x.id].kind === 'equip').length > 1 ? 380 : 180;
  if (L === 'Bo-Stab: Falle zerstören') return 470;
  if (L === 'Angel Arm auslösen') { const tot = oppMons.reduce((s, x) => s + (x.faceUp ? T.atkOf(G, x) : 1200), 0); return (oppMons.length >= 2 || oppMons.some(x => x.isBoss) || tot > 3500) ? 820 : 0; }
  if (L === 'Aktivieren') {
    switch (id) {
      case 'siegel': return 900;
      case 'kopfgeld': case 'dojo': return 700;
      case 'donut': return p.hand.length >= 2 ? 500 : 0;
      case 'pizza': return 380 * Math.min(2, T.distinctTurtles(G, pi));
      case 'kanal': case 'rufghg': return 600;
      case 'lostjuly': return 300 * G.P[T.opp(pi)].tz.filter(Boolean).length;
      case 'cowabunga': return main1 && G.turn > 1 && T.faceUpMons(G, pi).filter(x => T.hasTag(x, 'turtle') && x.pos === 'atk').length >= 2 ? 350 : 0;
      case 'teamangriff': { const t = T.fieldMons(G, T.opp(pi)); const mx = Math.max(...t.map(x => x.faceUp ? T.atkOf(G, x) + (x.isBoss ? 1500 : 0) : 1200)); return mx >= myMax(G, pi) || mx >= 2000 ? 600 + mx / 10 : 0; }
      case 'lovepeace': { const t = T.bounceTargets(G, pi).filter(x => x.ctrl !== pi); if (!t.length) return 0; const mx = Math.max(...t.map(x => x.faceUp ? T.atkOf(G, x) + (x.equip ? 500 : 0) : 1200)); return mx >= myMax(G, pi) || mx >= 2000 ? 550 + mx / 10 : 0; }
    }
  }
  return 0;
}

async function mainPhase(G, pi, ctx) {
  for (let guard = 0; guard < 40 && G.winner == null; guard++) {
    const acts = T.actions(G, pi).filter(a => !a.attack);
    let best = null, bs = 0;
    for (const a of acts) { const s = score(G, pi, a); if (s > bs) { bs = s; best = a; } }
    if (!best) break;
    const ok = await best.run();
    if (!ok) break;
  }
}
function winScore(G, a, t, av) {
  if (t === 'direct') return 5000 + av;
  const tv = t.faceUp ? (t.pos === 'atk' ? T.atkOf(G, t) : T.defOf(G, t)) : T.defOf(G, t);
  if (av <= tv) return t.isBoss && G.P[t.ctrl].last && av === tv && t.pos === 'atk' ? 1 : -1;
  return (t.isBoss ? 3000 : 0) + (G.P[t.ctrl].last && t.isBoss ? 10000 : 0) + (t.faceUp ? T.atkOf(G, t) : 1000) + (t.equip ? 500 : 0);
}
async function battle(G, pi) {
  for (let guard = 0; guard < 30 && G.winner == null && G.phase === 'battle' && !G.endBattle; guard++) {
    const atts = T.fieldMons(G, pi).filter(c => T.canAttack(G, pi, c)).sort((a, b) => T.atkOf(G, b) - T.atkOf(G, a));
    let did = false;
    for (const a of atts) {
      const targets = T.attackTargets(G, pi);
      let best = null, bs = 0;
      for (const t of targets) { const av = T.atkOf(G, a) + (a.id === 'raph' && t !== 'direct' ? 500 : 0); const s = winScore(G, a, t, av); if (s > bs) { bs = s; best = t; } }
      if (best) { await T.attack(G, pi, a, best); did = true; break; }
    }
    if (!did) break;
  }
}

function sortBy(arr, f, desc) { return arr.slice().sort((a, b) => desc ? f(b) - f(a) : f(a) - f(b)); }
function pick(G, pi, req) {
  const cs = req.cards, n = req.min || 1;
  switch (req.key) {
    case 'tribute': return sortBy(cs, c => (c.faceUp ? T.atkOf(G, c) : 500) + T.levelOf(c) * 100 + (c.equip ? 800 : 0), false).slice(0, n);
    case 'discard': return sortBy(cs, c => val(G, pi, c), false).slice(0, n);
    case 'discardEquip': return sortBy(cs, c => val(G, pi, c), false).slice(0, n);
    case 'bounce': { const o = cs.filter(c => c.ctrl !== pi); if (o.length) return sortBy(o, c => (c.faceUp ? T.atkOf(G, c) : 1200) + (c.equip ? 600 : 0), true).slice(0, n); return sortBy(cs, c => T.atkOf(G, c), false).slice(0, n); }
    case 'equip': { const id = req.text; const sig = Object.entries(SIG).find(([e]) => req.text.includes(T.C[e].name)); if (sig) { const m = cs.find(x => x.id === sig[1]); if (m) return [m]; } return sortBy(cs, c => T.atkOf(G, c), true).slice(0, n); }
    case 'lock': return sortBy(cs, c => c.faceUp && c.pos === 'atk' ? T.atkOf(G, c) : 0, true).slice(0, n);
    case 'trapzone': return cs.slice(0, n);
    default: return sortBy(cs, c => val(G, pi, c) + (T.isMon(c) ? T.D(c).atk / 20 : 0), true).slice(0, n);
  }
}
function reaction(G, pi, req) {
  const ev = req.ev, opts = req.options, has = id => opts.find(o => o.id === id);
  const prefer = (...ids) => { for (const id of ids) { const o = has(id); if (o) return o; } return null; };
  if (ev.type === 'attack') {
    const a = ev.attacker, t = ev.target; let av = T.atkOf(G, a);
    if (!t) { const remaining = T.fieldMons(G, ev.by).filter(c => T.canAttack(G, ev.by, c)).length; if (av >= 1000 || G.P[pi].lp - av <= 0) return remaining >= 1 ? prefer('ausweich', 'kanaldeckel', 'entwaffnen', 'rauch') : prefer('kanaldeckel', 'entwaffnen', 'rauch', 'ausweich'); return null; }
    if (a.id === 'raph') av += 500;
    const tv = t.faceUp ? (t.pos === 'atk' ? T.atkOf(G, t) : T.defOf(G, t)) : T.defOf(G, t);
    if (av > tv || (t.pos === 'atk' && av === tv)) { if (!t.isBoss || !G.P[pi].last) { const n = has('ninja'); if (n && !t.isBoss && T.atkOf(G, t) >= 1200) return n; } return prefer('kanaldeckel', 'entwaffnen', 'rauch', 'ausweich', 'ninja'); }
    return null;
  }
  if (ev.type === 'damage') return ev.amount >= 700 || G.P[pi].lp - ev.amount <= 0 ? opts[0] : null;
  if (ev.type === 'destroyEffect') { const own = ev.victims.filter(v => v.ctrl === pi); const loss = own.reduce((s, v) => s + T.D(v).atk + (v.isBoss ? 3000 : 0), 0); return loss >= 1500 ? opts[0] : null; }
  if (ev.type === 'summon') return opts[0];
  if (ev.type === 'destroyed') { const o = opts[0]; if (o.id === 'totgeglaubt' && T.levelOf(ev.card) < 3) return null; return o; }
  return null;
}

function makeAI() {
  return {
    isAI: true,
    async choose(G, pi, req) {
      if (req.type === 'yesno') { if (req.key === 'lovepeace') return req.card.ctrl === pi; return true; }
      if (req.type === 'pick') return pick(G, pi, req);
      if (req.type === 'reaction') return reaction(G, pi, req);
      return null;
    },
    async takeTurn(G, pi) {
      await mainPhase(G, pi);
      if (G.winner != null) return;
      if (T.toBattle(G)) await battle(G, pi);
      if (G.winner != null) return;
      T.toMain2(G);
      await mainPhase(G, pi);
    }
  };
}
const API = { makeAI };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.TCGAI = API;
})(typeof window !== 'undefined' ? window : globalThis);
