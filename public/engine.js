// ===== TCG-Prototyp: Engine (Regeln + Karten) =====
(function (root) {
'use strict';

// ---------- Kartendefinitionen ----------
const C = {};
const M = (id, o) => { C[id] = Object.assign({ id, kind: 'monster', tags: [] }, o); };
const S = (id, o) => { C[id] = Object.assign({ id, kind: 'spell', tags: [] }, o); };
const T = (id, o) => { C[id] = Object.assign({ id, kind: 'trap', tags: [] }, o); };
const E = (id, o) => { C[id] = Object.assign({ id, kind: 'equip', tags: [], atk: 0, def: 0 }, o); };
const B = (id, o) => { C[id] = Object.assign({ id, kind: 'boss', tags: [] }, o); };

// --- Trigun ---
B('vash', { arch: 'trigun',
  front: { name: 'Vash the Stampede', level: 6, attr: 'Licht', type: 'Krieger', atk: 2400, def: 2200,
    text: 'Love & Peace: 1× pro Zug, wenn ein Monster durch Kampf zerstört würde, kannst du es stattdessen auf die Hand seines Besitzers zurückschicken. Verwandlung: Liegen insgesamt {V} oder mehr Monster in beiden Friedhöfen, kannst du diese Karte in deiner Hauptphase umdrehen.' },
  back: { name: 'The Humanoid Typhoon', level: 9, attr: 'Licht', type: 'Krieger', atk: 3000, def: 3000,
    text: 'Kann in jeder Kampfphase zweimal angreifen. Wenn diese Karte ein Monster durch Kampf zerstört, erleidet dein Gegner 500 Schaden.' } });
M('meryl', { name: 'Meryl Stryfe', arch: 'trigun', level: 3, attr: 'Licht', type: 'Krieger', atk: 1200, def: 1400,
  text: 'Wenn diese Karte als Normalbeschwörung beschworen wird: Nimm 1 „Bernardelli“-Falle aus deinem Deck auf deine Hand.' });
M('milly', { name: 'Milly Thompson', arch: 'trigun', level: 4, attr: 'Erde', type: 'Krieger', atk: 1700, def: 1000,
  text: 'Ist „Meryl Stryfe“ auf deinem Feld, erhält diese Karte +300 ATK. Wird diese Karte durch Kampf zerstört: Ziehe 1 Karte.' });
M('rem', { name: 'Rem Saverem', arch: 'trigun', level: 2, attr: 'Licht', type: 'Hexer', atk: 300, def: 1800,
  text: 'FLIP: Nimm 1 „Siegel“ aus deinem Deck auf deine Hand.' });
M('wolfwood', { name: 'Nicholas D. Wolfwood', arch: 'trigun', level: 6, attr: 'Dunkel', type: 'Krieger', atk: 2300, def: 1800,
  text: 'Wenn diese Karte ein Monster durch Kampf zerstört: Du kannst 1 „Punisher“ aus deinem Deck an diese Karte anlegen.' });
M('legato', { name: 'Legato Bluesummers', arch: 'trigun', level: 5, attr: 'Dunkel', type: 'Hexer', atk: 2000, def: 1500,
  text: '1× pro Zug: Wähle 1 Monster deines Gegners. Solange diese Karte auf dem Feld ist, kann es nicht angreifen und seine Position nicht ändern.' });
M('knives', { name: 'Millions Knives', arch: 'trigun', level: 8, attr: 'Dunkel', type: 'Engel', atk: 2800, def: 2500,
  text: 'Wenn diese Karte beschworen wird: Zerstöre alle anderen Monster auf dem Spielfeld außer Bossen und „Gung-Ho Gun“-Monstern.' });
M('monev', { name: 'Monev the Gale', arch: 'trigun', tags: ['ghg'], level: 4, attr: 'Dunkel', type: 'Maschine', atk: 1900, def: 1200,
  text: 'Wenn diese Karte ein Monster durch Kampf zerstört: Dein Gegner erleidet 300 Schaden.' });
M('midvalley', { name: 'Midvalley the Hornfreak', arch: 'trigun', tags: ['ghg'], level: 4, attr: 'Dunkel', type: 'Hexer', atk: 1400, def: 1300,
  text: 'Solange diese Karte offen auf dem Feld ist, kann dein Gegner in deiner Kampfphase keine Fallen aktivieren.' });
M('raidei', { name: 'Rai-Dei the Blade', arch: 'trigun', tags: ['ghg'], level: 5, attr: 'Dunkel', type: 'Krieger', atk: 2200, def: 1600,
  text: 'Greift diese Karte ein Monster in Verteidigungsposition an, erleidet dein Gegner die Differenz zwischen ATK und DEF als Schaden (Durchschlag).' });
M('caine', { name: 'Caine the Longshot', arch: 'trigun', tags: ['ghg'], level: 3, attr: 'Dunkel', type: 'Maschine', atk: 800, def: 800,
  text: '1× pro Zug, in deiner Hauptphase: Dein Gegner erleidet 400 Schaden. Diese Karte kann in diesem Zug nicht angreifen.' });
M('zazie', { name: 'Zazie the Beast', arch: 'trigun', tags: ['ghg'], level: 4, attr: 'Dunkel', type: 'Bestie', atk: 1500, def: 1500,
  text: 'Wird diese Karte zerstört und auf den Friedhof gelegt: Du kannst 1 „Gung-Ho Gun“-Monster der Stufe 4 oder niedriger aus deinem Deck als Sonderbeschwörung beschwören.' });
S('siegel', { name: 'Siegel', arch: 'all',
  text: 'Lege die Tribute, die dein Boss braucht: Beschwöre deinen Boss aus deiner Boss-Zone auf die Boss-Feldzone. Ist dein Boss bereits auf dem Feld, kannst du diese Karte stattdessen abwerfen und 1 Karte ziehen.' });
S('lovepeace', { name: 'Love & Peace', arch: 'trigun',
  text: 'Wähle 1 Monster auf dem Spielfeld, kein Boss. Gib es auf die Hand seines Besitzers zurück. Ist Vash auf deinem Feld, ziehe danach 1 Karte.' });
S('kopfgeld', { name: '60 Milliarden $$ Kopfgeld', arch: 'trigun',
  text: 'Nimm 1 „Trigun“-Monster der Stufe 4 oder niedriger aus deinem Deck auf deine Hand.' });
S('donut', { name: 'Donut-Pause', arch: 'trigun', text: 'Ziehe 2 Karten, dann lege 1 Karte von deiner Hand auf den Friedhof.' });
S('rufghg', { name: 'Ruf der Gung-Ho Guns', arch: 'trigun', text: 'Beschwöre 1 „Gung-Ho Gun“-Monster aus deinem Friedhof als Sonderbeschwörung.' });
S('lostjuly', { name: 'Lost July', arch: 'trigun',
  text: 'Nur aktivierbar, wenn insgesamt 5 oder mehr Karten in beiden Friedhöfen liegen. Zerstöre alle Karten in den Fallenzonen deines Gegners.' });
T('entwaffnen', { name: 'Entwaffnen', arch: 'trigun', text: 'Wenn ein Monster deines Gegners angreift: Annulliere den Angriff und drehe das Monster in Verteidigungsposition.' });
T('ausweich', { name: 'Ausweichrolle', arch: 'trigun', text: 'Wenn ein Monster deines Gegners angreift: Annulliere den Angriff und beende die Kampfphase.' });
T('versicherung', { name: 'Bernardelli-Versicherung', arch: 'trigun', tags: ['bernardelli'],
  text: 'Wenn du Kampfschaden erleiden würdest: Der Schaden wird auf 0 reduziert, und du ziehst 1 Karte.' });
T('evakuierung', { name: 'Bernardelli-Evakuierung', arch: 'trigun', tags: ['bernardelli'],
  text: 'Wenn dein Gegner einen Effekt aktiviert, der ein Monster zerstören würde: Annulliere den Effekt.' });
T('totgeglaubt', { name: 'Totgeglaubt', arch: 'trigun',
  text: 'Wenn ein „Trigun“-Monster auf deinem Feld zerstört wird: Beschwöre es am Ende dieses Zuges aus deinem Friedhof als Sonderbeschwörung.' });
E('punisher', { name: 'Punisher', arch: 'trigun', atk: 600,
  text: 'Das ausgerüstete Monster erhält +600 ATK. Ist es „Nicholas D. Wolfwood“, verursacht es Durchschlagschaden.' });
E('revolver', { name: 'Vashs Revolver', arch: 'trigun', atk: 500,
  text: 'Nur für „Trigun“-Monster. Das ausgerüstete Monster erhält +500 ATK und kann nicht durch Fallen zerstört werden.' });
E('angelarm', { name: 'Angel Arm', arch: 'trigun', atk: 1000, bossOnly: 'vash',
  text: 'Boss-Ausrüstung, nur für Vash. +1000 ATK. Du kannst diese Karte auf den Friedhof legen, um alle Monster deines Gegners zu zerstören. Der Boss kann in diesem Zug nicht angreifen.' });

// --- TMNT ---
B('splinter', { arch: 'tmnt',
  front: { name: 'Splinter', level: 5, attr: 'Erde', type: 'Bestie', atk: 1800, def: 2000,
    text: 'Sensei: Alle „Turtle“-Monster auf deinem Feld erhalten +200 ATK. Verwandlung: Hast du {N} „Turtle“-Monster mit unterschiedlichen Namen auf deinem Feld oder in deinem Friedhof, kannst du diese Karte in deiner Hauptphase umdrehen.' },
  back: { name: 'Master Splinter', level: 8, attr: 'Erde', type: 'Bestie', atk: 3000, def: 2800,
    text: 'Alle „Turtle“-Monster auf deinem Feld erhalten +300 ATK (statt +200). „Turtle“-Monster auf deinem Feld können nicht durch Effekte deines Gegners zerstört werden.' } });
M('leo', { name: 'Leonardo', arch: 'tmnt', tags: ['turtle'], level: 4, attr: 'Wasser', type: 'Reptil', atk: 2100, def: 1200,
  text: 'Wenn diese Karte beschworen wird: Du kannst 1 „Turtle“-Monster mit anderem Namen von deiner Hand als Sonderbeschwörung beschwören.' });
M('raph', { name: 'Raphael', arch: 'tmnt', tags: ['turtle'], level: 4, attr: 'Wasser', type: 'Reptil', atk: 2200, def: 1000,
  text: 'Greift diese Karte ein Monster an, erhält sie bis zum Ende des Kampfes +500 ATK.' });
M('donnie', { name: 'Donatello', arch: 'tmnt', tags: ['turtle'], level: 4, attr: 'Wasser', type: 'Reptil', atk: 1800, def: 1700,
  text: 'Wenn diese Karte beschworen wird: Nimm 1 „TMNT“-Ausrüstungskarte aus deinem Deck auf deine Hand.' });
M('mikey', { name: 'Michelangelo', arch: 'tmnt', tags: ['turtle'], level: 4, attr: 'Wasser', type: 'Reptil', atk: 1900, def: 1400,
  text: 'Wenn diese Karte beschworen wird, während du ein anderes „Turtle“-Monster kontrollierst: Ziehe 1 Karte.' });
M('april', { name: "April O'Neil", arch: 'tmnt', level: 3, attr: 'Licht', type: 'Krieger', atk: 1000, def: 1200,
  text: 'Wenn diese Karte beschworen wird: Nimm 1 „Turtle“-Monster aus deinem Deck auf deine Hand.' });
M('casey', { name: 'Casey Jones', arch: 'tmnt', level: 4, attr: 'Erde', type: 'Krieger', atk: 1700, def: 1100,
  text: 'Wird diese Karte durch Kampf zerstört: Nimm 1 Ausrüstungskarte aus deinem Friedhof auf deine Hand.' });
M('foot', { name: 'Foot-Soldat', arch: 'tmnt', tags: ['foot'], level: 2, attr: 'Dunkel', type: 'Krieger', atk: 800, def: 600,
  text: 'Wenn diese Karte beschworen wird: Du kannst 1 „Foot-Soldat“ von deiner Hand als Sonderbeschwörung beschwören.' });
M('baxter', { name: 'Baxter Stockman', arch: 'tmnt', level: 3, attr: 'Dunkel', type: 'Maschine', atk: 1000, def: 1000,
  text: '1× pro Zug: Du kannst 1 Ausrüstungskarte von deiner Hand abwerfen, um 1 Karte in einer Fallenzone deines Gegners zu zerstören.' });
M('bebop', { name: 'Bebop & Rocksteady', arch: 'tmnt', level: 6, attr: 'Erde', type: 'Bestie', atk: 2400, def: 1600,
  text: 'Greift diese Karte an, kann dein Gegner bis zum Ende des Kampfes keine Fallen aktivieren.' });
M('shredder', { name: 'Shredder', arch: 'tmnt', tags: ['foot'], level: 8, attr: 'Dunkel', type: 'Krieger', atk: 2700, def: 2400,
  text: 'Wenn diese Karte beschworen wird: Beschwöre bis zu 2 „Foot“-Monster aus deinem Deck als Sonderbeschwörung.' });
S('pizza', { name: 'Pizza-Zeit', arch: 'tmnt', text: 'Ziehe 1 Karte für jedes „Turtle“-Monster mit unterschiedlichem Namen auf deinem Feld (max. 2).' });
S('kanal', { name: 'Aus der Kanalisation', arch: 'tmnt', text: 'Beschwöre 1 „Turtle“-Monster aus deiner Hand oder deinem Friedhof als Sonderbeschwörung.' });
S('dojo', { name: 'Training im Dojo', arch: 'tmnt',
  text: 'Nimm 1 „Turtle“-Monster und 1 „TMNT“-Ausrüstungskarte aus deinem Deck auf deine Hand, dann lege 1 Karte von deiner Hand auf den Friedhof.' });
S('teamangriff', { name: 'Teamangriff', arch: 'tmnt', text: 'Nur aktivierbar, wenn du 2 oder mehr „Turtle“-Monster kontrollierst. Zerstöre 1 Monster deines Gegners.' });
T('kanaldeckel', { name: 'Kanaldeckel-Falle', arch: 'tmnt', text: 'Wenn ein Monster deines Gegners angreift: Zerstöre das angreifende Monster.' });
S('cowabunga', { name: 'Cowabunga!', arch: 'tmnt', text: 'Bis zum Ende dieses Zuges erhalten alle „Turtle“-Monster auf deinem Feld +500 ATK.' });
T('ninja', { name: 'Ninja-Verschwinden', arch: 'tmnt',
  text: 'Wenn ein „TMNT“-Monster auf deinem Feld als Angriffsziel gewählt wird: Annulliere den Angriff und gib dein Monster auf deine Hand zurück.' });
T('rauch', { name: 'Rauchbombe', arch: 'tmnt', text: 'Wenn ein Monster deines Gegners angreift: Annulliere den Angriff.' });
T('hinterhalt', { name: 'Hinterhalt aus den Schatten', arch: 'tmnt',
  text: 'Wenn dein Gegner ein Monster beschwört: Beschwöre 1 „Turtle“-Monster von deiner Hand als Sonderbeschwörung.' });
T('familie', { name: 'Familienbande', arch: 'tmnt',
  text: 'Wenn ein „Turtle“-Monster auf deinem Feld zerstört wird: Nimm 1 „Turtle“-Monster mit anderem Namen aus deinem Deck auf deine Hand.' });
E('katanas', { name: 'Katanas', arch: 'tmnt', atk: 500, text: 'Das ausgerüstete Monster erhält +500 ATK. Ist es „Leonardo“: 1× pro Zug, wenn er ein Monster durch Kampf zerstört, darf er noch einmal angreifen.' });
E('sai', { name: 'Sai', arch: 'tmnt', atk: 500, text: 'Das ausgerüstete Monster erhält +500 ATK. Ist es „Raphael“, verursacht er Durchschlagschaden.' });
E('bostab', { name: 'Bo-Stab', arch: 'tmnt', def: 500, text: 'Das ausgerüstete Monster erhält +500 DEF. Ist es „Donatello“: 1× pro Zug kannst du 1 Karte in einer Fallenzone deines Gegners zerstören.' });
E('nunchaku', { name: 'Nunchaku', arch: 'tmnt', atk: 500, text: 'Das ausgerüstete Monster erhält +500 ATK. Ist es „Michelangelo“: Wenn er ein Monster durch Kampf zerstört, ziehe 1 Karte.' });
E('hockey', { name: 'Hockeyschläger', arch: 'tmnt', atk: 400, text: 'Das ausgerüstete Monster erhält +400 ATK. Ist es „Casey Jones“, erhält es zusätzlich +300 ATK.' });
E('panzer', { name: 'Schildkrötenpanzer', arch: 'tmnt', def: 800, text: 'Das ausgerüstete Monster erhält +800 DEF. 1× pro Zug wird es nicht durch Kampf zerstört.' });
E('wanderstab', { name: 'Splinters Wanderstab', arch: 'tmnt', atk: 500, def: 500, bossOnly: 'splinter',
  text: 'Boss-Ausrüstung, nur für Splinter. +500 ATK und +500 DEF. „Turtle“-Monster auf deinem Feld können nicht als Ziel von Effekten deines Gegners gewählt werden.' });

const DECKS = {
  trigun: { name: 'Trigun', boss: 'vash', list: [
    ['siegel', 3], ['meryl', 2], ['milly', 2], ['rem', 2], ['wolfwood', 2], ['legato', 1], ['knives', 1], ['monev', 2],
    ['midvalley', 2], ['raidei', 1], ['caine', 1], ['zazie', 1], ['lovepeace', 3], ['kopfgeld', 2], ['donut', 1], ['rufghg', 1],
    ['lostjuly', 1], ['entwaffnen', 2], ['ausweich', 2], ['versicherung', 2], ['evakuierung', 1], ['totgeglaubt', 1],
    ['punisher', 2], ['revolver', 1], ['angelarm', 1]] },
  tmnt: { name: 'TMNT', boss: 'splinter', list: [
    ['siegel', 3], ['leo', 2], ['raph', 2], ['donnie', 2], ['mikey', 2], ['april', 2], ['casey', 2], ['foot', 3], ['baxter', 1],
    ['bebop', 1], ['shredder', 1], ['teamangriff', 2], ['kanal', 2], ['dojo', 1], ['cowabunga', 1], ['ninja', 2], ['kanaldeckel', 2],
    ['hinterhalt', 1], ['familie', 1], ['katanas', 1], ['sai', 1], ['bostab', 1], ['nunchaku', 1], ['hockey', 1], ['panzer', 1], ['wanderstab', 1]] }
};

// ---------- Hilfen ----------
const rnd = (G) => { G.seed = (G.seed * 1664525 + 1013904223) >>> 0; return G.seed / 4294967296; };
function shuffle(G, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(G) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const opp = (i) => 1 - i;
function D(c) { const d = C[c.id]; return d.kind === 'boss' ? Object.assign({ kind: 'boss', arch: d.arch, tags: d.tags, id: d.id }, d[c.side || 'front']) : d; }
function nameOf(c) { return D(c).name; }
function levelOf(c) { return D(c).level || 0; }
function isMon(c) { const k = C[c.id].kind; return k === 'monster' || k === 'boss'; }
function hasTag(c, t) { return (C[c.id].tags || []).includes(t); }
function archOf(c) { return C[c.id].arch; }
function tributesFor(lvl) { return lvl >= 7 ? 2 : lvl >= 5 ? 1 : 0; }
function log(G, t) { G.log.push(t); if (G.onLog) G.onLog(t); }
function changed(G) { if (G.onChange) G.onChange(); }

function newCard(G, id, owner) { return { uid: ++G.uidc, id, owner, ctrl: owner, faceUp: false, pos: 'atk', equip: null, side: 'front', attacks: 0, sumTurn: -1, posTurn: -1, setTurn: -1, once: {}, lockedBy: null }; }
function resetCard(c) { c.faceUp = false; c.pos = 'atk'; c.equip = null; c.side = 'front'; c.attacks = 0; c.sumTurn = -1; c.posTurn = -1; c.setTurn = -1; c.once = {}; c.lockedBy = null; c.ctrl = c.owner; c.noAttack = false; c.extraAtk = 0; }

function fieldMons(G, pi) { const p = G.P[pi]; const a = p.mz.filter(Boolean); if (p.bossOn) a.push(p.boss); return a; }
function faceUpMons(G, pi) { return fieldMons(G, pi).filter(c => c.faceUp); }
function hasFaceUp(G, pi, id) { return faceUpMons(G, pi).some(c => c.id === id); }
function freeMZ(G, pi) { return G.P[pi].mz.indexOf(null); }
function freeTZ(G, pi) { return G.P[pi].tz.indexOf(null); }
function graveMons(G) { return G.P[0].grave.filter(isMon).length + G.P[1].grave.filter(isMon).length; }
function graveTotal(G) { return G.P[0].grave.length + G.P[1].grave.length; }
function bossOf(G, pi) { const p = G.P[pi]; return p.bossOn ? p.boss : null; }
function vashOnField(G, pi) { const b = bossOf(G, pi); return !!(b && b.id === 'vash'); }
function distinctTurtles(G, pi) { return new Set(faceUpMons(G, pi).filter(c => hasTag(c, 'turtle')).map(c => c.id)).size; }

function atkOf(G, c) {
  let a = D(c).atk || 0;
  if (c.equip) { const e = C[c.equip.id]; a += e.atk || 0; if (c.equip.id === 'hockey' && c.id === 'casey') a += 300; }
  if (c.id === 'milly' && hasFaceUp(G, c.ctrl, 'meryl')) a += 300;
  if (hasTag(c, 'turtle')) { const b = bossOf(G, c.ctrl); if (b && b.id === 'splinter' && b.faceUp) a += b.side === 'back' ? (G.set.auraBack ?? 300) : (G.set.auraFront ?? 200); if (G.P[c.ctrl].cowabunga) a += 500; }
  return Math.max(0, a);
}
function defOf(G, c) { let d = D(c).def || 0; if (c.equip) d += C[c.equip.id].def || 0; return Math.max(0, d); }
function specialLimit(G) { return G.set.special >= 99 ? 99 : G.set.special; }
function canSpecial(G, pi) { return G.P[pi].specials < specialLimit(G); }

async function ask(G, pi, req) { return await G.ctrl[pi].choose(G, pi, req); }
async function pause(G) { changed(G); if (G.sleep) await G.sleep(); }

// ---------- Spielaufbau ----------
function newGame(opts) {
  const set = Object.assign({ lp: 8000, special: 2, traps: 4, splinterN: 3, vashN: 8, splinterGrave: true, maxTurns: 80 }, opts.settings || {});
  const G = { set, seed: (opts.seed >>> 0) || ((Math.random() * 4294967296) >>> 0), uidc: 0, log: [], turn: 0, cur: 0, phase: 'draw',
    winner: null, endReason: '', endQueue: [], ctrl: opts.ctrl, stats: { boss: [0, 0], flip: [0, 0], last: [0, 0] } };
  G.P = [0, 1].map(i => {
    const dk = DECKS[opts.decks[i]];
    const p = { idx: i, deckId: opts.decks[i], deckName: dk.name, label: (opts.names || ['Spieler 1', 'Spieler 2'])[i], lp: set.lp, deck: [], hand: [], grave: [],
      mz: [null, null, null, null], tz: new Array(set.traps).fill(null), boss: null, bossOn: false, normal: false, specials: 0, last: false, cowabunga: false, siegelDone: false };
    dk.list.forEach(([id, n]) => { for (let k = 0; k < n; k++) p.deck.push(newCard(G, id, i)); });
    p.boss = newCard(G, dk.boss, i); p.boss.faceUp = true; p.boss.isBoss = true;
    shuffle(G, p.deck);
    return p;
  });
  G.first = opts.first != null ? opts.first : (rnd(G) < 0.5 ? 0 : 1);
  G.cur = G.first;
  for (const p of G.P) for (let k = 0; k < 5; k++) p.hand.push(p.deck.pop());
  log(G, `${G.P[G.first].label} beginnt.`);
  return G;
}

function lose(G, pi, why) { if (G.winner != null) return; G.winner = opp(pi); G.endReason = why; log(G, `${G.P[pi].label} verliert: ${why}`); changed(G); }

function draw(G, pi, n = 1) {
  const p = G.P[pi];
  for (let k = 0; k < n; k++) { if (!p.deck.length) { lose(G, pi, 'kein Deck mehr zum Ziehen'); return; } p.hand.push(p.deck.pop()); }
}

// ---------- Schaden & Letztes Gefecht ----------
function damage(G, pi, n, src) {
  if (G.winner != null || n <= 0) return;
  const p = G.P[pi];
  if (p.last) { log(G, `${p.label} ist im Letzten Gefecht: Schaden zählt nicht.`); return; }
  p.lp = Math.max(0, p.lp - n);
  log(G, `${p.label} erleidet ${n} Schaden${src ? ' (' + src + ')' : ''} → ${p.lp} LP.`);
  if (p.lp <= 0) enterLastStand(G, pi);
}
function enterLastStand(G, pi) {
  const p = G.P[pi]; p.last = true; G.stats.last[pi]++;
  if (!p.bossOn) {
    resetCard(p.boss); p.boss.faceUp = true; p.boss.pos = 'atk'; p.boss.sumTurn = G.turn; p.bossOn = true;
    log(G, `LETZTES GEFECHT! ${nameOf(p.boss)} erscheint automatisch für ${p.label}.`);
  } else { p.boss.pos = 'atk'; p.boss.faceUp = true; log(G, `LETZTES GEFECHT! ${p.label} muss mit ${nameOf(p.boss)} überleben.`); }
}

// ---------- Feld verlassen ----------
function removeFromField(G, c) {
  const p = G.P[c.ctrl];
  if (c.isBoss) { p.bossOn = false; }
  else { const i = p.mz.indexOf(c); if (i >= 0) p.mz[i] = null; }
  if (c.equip) { const e = c.equip; c.equip = null; resetCard(e); G.P[e.owner].grave.push(e); }
  // Legato-Sperren lösen
  for (const q of G.P) for (const m of fieldMons(G, q.idx)) if (m.lockedBy === c.uid) m.lockedBy = null;
}
function bossLeaves(G, c, how) {
  const p = G.P[c.owner];
  resetCard(c); c.faceUp = true; c.isBoss = true;
  log(G, `${nameOf(c)} kehrt in die Boss-Zone zurück (${how}).`);
  if (p.last) lose(G, c.owner, 'Boss im Letzten Gefecht besiegt');
}
async function toHand(G, c, why) {
  removeFromField(G, c);
  if (c.isBoss) { bossLeaves(G, c, why); return; }
  resetCard(c); G.P[c.owner].hand.push(c); log(G, `${nameOf(c)} geht auf die Hand zurück (${why}).`);
}
// by: 'battle' | 'effect' | 'trap'; srcPi = Verursacher
async function destroy(G, c, by, srcPi, action) {
  if (G.winner != null) return false;
  const ctrl = c.ctrl;
  // Schutz
  if (by !== 'battle' && srcPi !== ctrl && hasTag(c, 'turtle')) { const b = bossOf(G, ctrl); if (b && b.id === 'splinter' && b.side === 'back') { log(G, `${nameOf(c)} ist durch Master Splinter geschützt.`); return false; } }
  if (by === 'trap' && c.equip && c.equip.id === 'revolver') { log(G, `${nameOf(c)} ist durch Vashs Revolver geschützt.`); return false; }
  if (by === 'battle' && c.equip && c.equip.id === 'panzer' && !c.once.panzer) { c.once.panzer = G.turn; log(G, `Schildkrötenpanzer schützt ${nameOf(c)}.`); return false; }
  if (by === 'battle' && !c.isBoss) {
    for (const pi of [0, 1]) {
      const b = bossOf(G, pi);
      if (b && b.id === 'vash' && b.side === 'front' && b.faceUp && b.once.lp !== G.turn) {
        const yes = await ask(G, pi, { type: 'yesno', key: 'lovepeace', card: c, text: `Love & Peace (Vash): ${nameOf(c)} stattdessen auf die Hand zurückschicken?` });
        if (yes) { b.once.lp = G.turn; await toHand(G, c, 'Love & Peace'); return 'hand'; }
      }
    }
  }
  removeFromField(G, c);
  if (c.isBoss) { bossLeaves(G, c, 'zerstört'); return true; }
  const name = nameOf(c);
  resetCard(c); G.P[c.owner].grave.push(c);
  log(G, `${name} wird zerstört.`);
  // Auslöser
  if (c.id === 'milly' && by === 'battle') { draw(G, c.owner, 1); log(G, 'Milly: 1 Karte gezogen.'); }
  if (c.id === 'casey' && by === 'battle') {
    const eqs = G.P[c.owner].grave.filter(x => C[x.id].kind === 'equip');
    if (eqs.length) { const [e] = await ask(G, c.owner, { type: 'pick', key: 'search', text: 'Casey Jones: Ausrüstung aus dem Friedhof auf die Hand', cards: eqs, min: 1, max: 1 }); moveTo(G.P[c.owner].grave, G.P[c.owner].hand, e); log(G, `Casey: ${nameOf(e)} auf die Hand.`); }
  }
  if (c.id === 'zazie') {
    const opts = G.P[c.owner].deck.filter(x => hasTag(x, 'ghg') && levelOf(x) <= 4);
    if (opts.length && canSpecial(G, c.owner) && freeMZ(G, c.owner) >= 0 && await ask(G, c.owner, { type: 'yesno', key: 'special', text: 'Zazie: Gung-Ho Gun aus dem Deck beschwören?' })) {
      const [t] = await ask(G, c.owner, { type: 'pick', key: 'special', text: 'Zazie: Welches Gung-Ho Gun?', cards: opts, min: 1, max: 1 });
      await specialSummon(G, c.owner, t, G.P[c.owner].deck);
    }
  }
  if (G.winner == null) await reactionWindow(G, ctrl, { type: 'destroyed', card: c, action: action || {} });
  return true;
}
function moveTo(from, to, c) { const i = from.indexOf(c); if (i >= 0) from.splice(i, 1); to.push(c); }

// ---------- Reaktionen (eine pro Aktion) ----------
const TRAPS = {
  entwaffnen: { on: 'attack', can: (G, pi, ev) => true, run: async (G, pi, ev) => { ev.negated = true; ev.attacker.pos = 'def'; ev.attacker.posTurn = G.turn; log(G, `${nameOf(ev.attacker)} wird entwaffnet und in Verteidigung gedreht.`); } },
  ausweich: { on: 'attack', can: () => true, run: async (G, pi, ev) => { ev.negated = true; G.endBattle = true; log(G, 'Ausweichrolle: Die Kampfphase endet.'); } },
  kanaldeckel: { on: 'attack', can: () => true, run: async (G, pi, ev) => { ev.negated = true; log(G, `Kanaldeckel-Falle: ${nameOf(ev.attacker)} stürzt ab.`); await destroy(G, ev.attacker, 'trap', pi, ev.action); } },
  rauch: { on: 'attack', can: () => true, run: async (G, pi, ev) => { ev.negated = true; log(G, 'Rauchbombe: Angriff annulliert.'); } },
  ninja: { on: 'attack', can: (G, pi, ev) => ev.target && ev.target.ctrl === pi && archOf(ev.target) === 'tmnt', run: async (G, pi, ev) => { ev.negated = true; await toHand(G, ev.target, 'Ninja-Verschwinden'); } },
  versicherung: { on: 'damage', can: (G, pi, ev) => ev.to === pi && ev.amount > 0, run: async (G, pi, ev) => { ev.amount = 0; draw(G, pi, 1); log(G, 'Bernardelli-Versicherung: Schaden auf 0, 1 Karte gezogen.'); } },
  evakuierung: { on: 'destroyEffect', can: (G, pi, ev) => ev.by !== pi, run: async (G, pi, ev) => { ev.negated = true; log(G, `Bernardelli-Evakuierung: ${ev.name} wird annulliert.`); } },
  totgeglaubt: { on: 'destroyed', can: (G, pi, ev) => ev.card.owner === pi && archOf(ev.card) === 'trigun' && isMon(ev.card) && !ev.card.isBoss && G.P[pi].grave.includes(ev.card),
    run: async (G, pi, ev) => { G.endQueue.push({ pi, card: ev.card }); log(G, `Totgeglaubt: ${nameOf(ev.card)} kehrt am Ende des Zuges zurück.`); } },
  familie: { on: 'destroyed', can: (G, pi, ev) => ev.card.owner === pi && hasTag(ev.card, 'turtle') && G.P[pi].deck.some(x => hasTag(x, 'turtle') && x.id !== ev.card.id),
    run: async (G, pi, ev) => { const opts = G.P[pi].deck.filter(x => hasTag(x, 'turtle') && x.id !== ev.card.id); const [t] = await ask(G, pi, { type: 'pick', key: 'search', text: 'Familienbande: Turtle auf die Hand', cards: opts, min: 1, max: 1 }); moveTo(G.P[pi].deck, G.P[pi].hand, t); log(G, `Familienbande: ${nameOf(t)} auf die Hand.`); } },
  hinterhalt: { on: 'summon', can: (G, pi, ev) => ev.by !== pi && canSpecial(G, pi) && freeMZ(G, pi) >= 0 && G.P[pi].hand.some(x => hasTag(x, 'turtle')),
    run: async (G, pi, ev) => { const opts = G.P[pi].hand.filter(x => hasTag(x, 'turtle')); const [t] = await ask(G, pi, { type: 'pick', key: 'special', text: 'Hinterhalt: Turtle von der Hand beschwören', cards: opts, min: 1, max: 1 }); await specialSummon(G, pi, t, G.P[pi].hand); } }
};
function trapsBlocked(G, pi) {
  if (pi !== G.cur && G.phase === 'battle' && hasFaceUp(G, G.cur, 'midvalley')) return 'Midvalley';
  if (pi !== G.cur && G.bebopLock) return 'Bebop & Rocksteady';
  return null;
}
async function reactionWindow(G, pi, ev) {
  if (G.winner != null) return null;
  ev.action = ev.action || {};
  if (ev.action.reacted) return null;
  if (trapsBlocked(G, pi)) return null;
  const opts = G.P[pi].tz.filter(t => t && t.setTurn < G.turn && TRAPS[t.id] && TRAPS[t.id].on === ev.type && TRAPS[t.id].can(G, pi, ev));
  if (!opts.length) return null;
  const pick = await ask(G, pi, { type: 'reaction', ev, options: opts });
  if (!pick) return null;
  ev.action.reacted = true;
  const i = G.P[pi].tz.indexOf(pick); G.P[pi].tz[i] = null; resetCard(pick); G.P[pi].grave.push(pick);
  log(G, `${G.P[pi].label} aktiviert die Falle „${nameOf(pick)}“.`);
  await TRAPS[pick.id].run(G, pi, ev);
  await pause(G);
  return pick;
}

// ---------- Beschwören ----------
async function onSummoned(G, pi, c, how) {
  // Reaktion des Gegners (z. B. Hinterhalt)
  if (how !== 'set') await reactionWindow(G, opp(pi), { type: 'summon', card: c, by: pi, action: {} });
  if (G.winner != null || !c.faceUp || !fieldMons(G, pi).includes(c)) return;
  const p = G.P[pi];
  switch (c.id) {
    case 'meryl': if (how === 'normal') { const o = p.deck.filter(x => hasTag(x, 'bernardelli')); if (o.length) { const [t] = await ask(G, pi, { type: 'pick', key: 'search', text: 'Meryl: Bernardelli-Falle suchen', cards: o, min: 1, max: 1 }); moveTo(p.deck, p.hand, t); log(G, `Meryl sucht ${nameOf(t)}.`); } } break;
    case 'knives': await knivesEffect(G, pi, c); break;
    case 'leo': { const o = p.hand.filter(x => hasTag(x, 'turtle') && x.id !== 'leo'); if (o.length && canSpecial(G, pi) && freeMZ(G, pi) >= 0 && await ask(G, pi, { type: 'yesno', key: 'special', text: 'Leonardo: Turtle von der Hand beschwören?' })) { const [t] = await ask(G, pi, { type: 'pick', key: 'special', text: 'Welche Turtle?', cards: o, min: 1, max: 1 }); await specialSummon(G, pi, t, p.hand); } } break;
    case 'donnie': { const o = p.deck.filter(x => C[x.id].kind === 'equip' && archOf(x) === 'tmnt'); if (o.length) { const [t] = await ask(G, pi, { type: 'pick', key: 'search', text: 'Donatello: Ausrüstung suchen', cards: o, min: 1, max: 1 }); moveTo(p.deck, p.hand, t); log(G, `Donatello sucht ${nameOf(t)}.`); } } break;
    case 'mikey': if (faceUpMons(G, pi).some(x => hasTag(x, 'turtle') && x !== c)) { draw(G, pi, 1); log(G, 'Michelangelo: 1 Karte gezogen.'); } break;
    case 'april': { const o = p.deck.filter(x => hasTag(x, 'turtle')); if (o.length) { const [t] = await ask(G, pi, { type: 'pick', key: 'search', text: "April: Turtle suchen", cards: o, min: 1, max: 1 }); moveTo(p.deck, p.hand, t); log(G, `April sucht ${nameOf(t)}.`); } } break;
    case 'foot': { const o = p.hand.filter(x => x.id === 'foot'); if (o.length && canSpecial(G, pi) && freeMZ(G, pi) >= 0 && await ask(G, pi, { type: 'yesno', key: 'special', text: 'Foot-Soldat: weiteren Foot-Soldat von der Hand beschwören?' })) await specialSummon(G, pi, o[0], p.hand); } break;
    case 'shredder': { for (let k = 0; k < 2; k++) { const o = p.deck.filter(x => hasTag(x, 'foot')); if (!o.length || !canSpecial(G, pi) || freeMZ(G, pi) < 0) break; if (!await ask(G, pi, { type: 'yesno', key: 'special', text: `Shredder: Foot-Monster aus dem Deck beschwören (${k + 1}/2)?` })) break; await specialSummon(G, pi, o[0], p.deck); } } break;
  }
}
async function knivesEffect(G, pi, src) {
  const victims = [...fieldMons(G, 0), ...fieldMons(G, 1)].filter(x => x !== src && !x.isBoss && !hasTag(x, 'ghg'));
  if (!victims.length) return;
  const ev = { type: 'destroyEffect', by: pi, name: 'Millions Knives', victims, action: {} };
  await reactionWindow(G, opp(pi), ev);
  if (ev.negated) return;
  log(G, 'Millions Knives zerstört das Feld!');
  for (const v of victims) if (fieldMons(G, v.ctrl).includes(v)) await destroy(G, v, 'effect', pi, ev.action);
}
function placeMon(G, pi, c, from, { faceUp = true, pos = 'atk' } = {}) {
  const p = G.P[pi]; const z = freeMZ(G, pi); if (z < 0) return false;
  if (from) { const i = from.indexOf(c); if (i >= 0) from.splice(i, 1); }
  resetCard(c); c.ctrl = pi; c.faceUp = faceUp; c.pos = pos; c.sumTurn = G.turn; p.mz[z] = c; return true;
}
async function specialSummon(G, pi, c, from) {
  if (!canSpecial(G, pi) || freeMZ(G, pi) < 0) return false;
  G.P[pi].specials++;
  placeMon(G, pi, c, from, { faceUp: true, pos: 'atk' });
  log(G, `${G.P[pi].label} beschwört ${nameOf(c)} per Sonderbeschwörung.`);
  await pause(G);
  await onSummoned(G, pi, c, 'special');
  return true;
}

// ---------- Aktionen ----------
function inMain(G, pi) { return G.winner == null && G.cur === pi && (G.phase === 'main1' || G.phase === 'main2'); }
function tributeFodder(G, pi, exclude) { return G.P[pi].mz.filter(c => c && c !== exclude); }

function canNormal(G, pi, c) {
  const p = G.P[pi]; if (!inMain(G, pi) || p.normal || !isMon(c) || !p.hand.includes(c)) return false;
  const need = tributesFor(levelOf(c)); const fod = tributeFodder(G, pi).length;
  if (fod < need) return false;
  return need > 0 || freeMZ(G, pi) >= 0;
}
async function normalSummon(G, pi, c, set) {
  if (!canNormal(G, pi, c)) return false;
  const p = G.P[pi]; const need = tributesFor(levelOf(c));
  if (need) {
    const trib = await ask(G, pi, { type: 'pick', key: 'tribute', text: `Tribut für ${nameOf(c)}: ${need} Monster opfern`, cards: tributeFodder(G, pi), min: need, max: need });
    if (!trib || trib.length !== need) return false;
    for (const t of trib) { removeFromField(G, t); resetCard(t); p.grave.push(t); log(G, `${nameOf(t)} wird geopfert.`); }
  }
  p.normal = true;
  placeMon(G, pi, c, p.hand, set ? { faceUp: false, pos: 'def' } : { faceUp: true, pos: 'atk' });
  log(G, set ? `${p.label} setzt ein Monster verdeckt.` : `${p.label} beschwört ${nameOf(c)}${need ? ' (Tributbeschwörung)' : ''}.`);
  await pause(G);
  await onSummoned(G, pi, c, set ? 'set' : 'normal');
  return true;
}
function canFlipSummon(G, pi, c) { return inMain(G, pi) && G.P[pi].mz.includes(c) && !c.faceUp && c.sumTurn < G.turn && c.posTurn !== G.turn; }
async function flipUp(G, pi, c, pos) {
  c.faceUp = true; c.pos = pos; log(G, `${nameOf(c)} wird aufgedeckt.`);
  if (c.id === 'rem') { const p = G.P[c.owner]; const o = p.deck.filter(x => x.id === 'siegel'); if (o.length) { moveTo(p.deck, p.hand, o[0]); log(G, 'Rem Saverem (FLIP): Siegel auf die Hand.'); } }
}
async function flipSummon(G, pi, c) {
  if (!canFlipSummon(G, pi, c)) return false;
  c.posTurn = G.turn; await flipUp(G, pi, c, 'atk'); await pause(G);
  await onSummoned(G, pi, c, 'flip'); return true;
}
function canChangePos(G, pi, c) {
  if (!inMain(G, pi) || !fieldMons(G, pi).includes(c) || !c.faceUp || c.sumTurn === G.turn || c.posTurn === G.turn || c.lockedBy) return false;
  if (c.isBoss && G.P[pi].last && c.pos === 'atk') return false;
  return true;
}
async function changePos(G, pi, c) { if (!canChangePos(G, pi, c)) return false; c.pos = c.pos === 'atk' ? 'def' : 'atk'; c.posTurn = G.turn; log(G, `${nameOf(c)} wechselt in ${c.pos === 'atk' ? 'Angriffs' : 'Verteidigungs'}position.`); await pause(G); return true; }

function canSetTrap(G, pi, c) { return inMain(G, pi) && C[c.id].kind === 'trap' && G.P[pi].hand.includes(c) && freeTZ(G, pi) >= 0; }
async function setTrap(G, pi, c) { if (!canSetTrap(G, pi, c)) return false; const p = G.P[pi]; const z = freeTZ(G, pi); moveTo(p.hand, [], c); resetCard(c); c.setTurn = G.turn; p.tz[z] = c; log(G, `${p.label} legt eine Falle verdeckt.`); await pause(G); return true; }

function equipTargets(G, pi, e) {
  const d = C[e.id];
  return faceUpMons(G, pi).filter(m => !m.equip && (d.bossOnly ? (m.isBoss && m.id === d.bossOnly) : true) && (e.id !== 'revolver' || archOf(m) === 'trigun'));
}
function bounceTargets(G, pi) {
  return [...fieldMons(G, 0), ...fieldMons(G, 1)].filter(m => !m.isBoss && !(m.ctrl !== pi && protectedFromTarget(G, m)));
}
function protectedFromTarget(G, m) { if (!hasTag(m, 'turtle')) return false; const b = bossOf(G, m.ctrl); return !!(b && b.equip && b.equip.id === 'wanderstab'); }

function canSpell(G, pi, c) {
  const p = G.P[pi], o = G.P[opp(pi)];
  if (!inMain(G, pi) || !p.hand.includes(c)) return false;
  const k = C[c.id].kind;
  if (k === 'equip') return equipTargets(G, pi, c).length > 0;
  if (k !== 'spell') return false;
  switch (c.id) {
    case 'siegel': if (p.bossOn) return p.deck.length > 0; return tributeFodder(G, pi).length >= tributesFor(levelOf(p.boss));
    case 'lovepeace': return bounceTargets(G, pi).length > 0;
    case 'kopfgeld': return p.deck.some(x => archOf(x) === 'trigun' && isMon(x) && levelOf(x) <= 4);
    case 'donut': return p.deck.length >= 2;
    case 'rufghg': return canSpecial(G, pi) && freeMZ(G, pi) >= 0 && p.grave.some(x => hasTag(x, 'ghg'));
    case 'lostjuly': return graveTotal(G) >= 5 && o.tz.some(Boolean);
    case 'pizza': return distinctTurtles(G, pi) > 0 && p.deck.length > 0;
    case 'kanal': return canSpecial(G, pi) && freeMZ(G, pi) >= 0 && [...p.hand, ...p.grave].some(x => hasTag(x, 'turtle'));
    case 'dojo': return p.deck.some(x => hasTag(x, 'turtle')) || p.deck.some(x => C[x.id].kind === 'equip' && archOf(x) === 'tmnt');
    case 'teamangriff': return faceUpMons(G, pi).filter(x => hasTag(x, 'turtle')).length >= 2 && fieldMons(G, opp(pi)).length > 0;
    case 'cowabunga': return !p.cowabunga && faceUpMons(G, pi).some(x => hasTag(x, 'turtle'));
  }
  return false;
}
async function playSpell(G, pi, c) {
  if (!canSpell(G, pi, c)) return false;
  const p = G.P[pi], k = C[c.id].kind;
  if (k === 'equip') {
    const t = await ask(G, pi, { type: 'pick', key: 'equip', text: `${nameOf(c)} anlegen an …`, cards: equipTargets(G, pi, c), min: 1, max: 1 });
    if (!t || !t[0]) return false;
    moveTo(p.hand, [], c); resetCard(c); c.faceUp = true; t[0].equip = c;
    log(G, `${p.label} rüstet ${nameOf(t[0])} mit ${nameOf(c)} aus.`); await pause(G); return true;
  }
  // Siegel-Sonderfall: abwerfen statt aktivieren
  if (c.id === 'siegel' && p.bossOn) { moveTo(p.hand, p.grave, c); draw(G, pi, 1); log(G, `${p.label} wirft ein Siegel ab und zieht 1 Karte.`); await pause(G); return true; }
  moveTo(p.hand, [], c); resetCard(c);
  log(G, `${p.label} aktiviert „${nameOf(c)}“.`);
  await pause(G);
  switch (c.id) {
    case 'siegel': {
      const need = tributesFor(levelOf(p.boss));
      if (need) { const trib = await ask(G, pi, { type: 'pick', key: 'tribute', text: `Tribut für ${nameOf(p.boss)}: ${need} Monster`, cards: tributeFodder(G, pi), min: need, max: need }); for (const t of trib) { removeFromField(G, t); resetCard(t); p.grave.push(t); log(G, `${nameOf(t)} wird geopfert.`); } }
      resetCard(p.boss); p.boss.isBoss = true; p.boss.faceUp = true; p.boss.pos = 'atk'; p.boss.sumTurn = G.turn; p.bossOn = true; G.stats.boss[pi]++;
      log(G, `${nameOf(p.boss)} betritt das Feld!`); await pause(G);
      await onSummoned(G, pi, p.boss, 'boss'); break;
    }
    case 'lovepeace': {
      const [t] = await ask(G, pi, { type: 'pick', key: 'bounce', text: 'Love & Peace: Monster zurück auf die Hand', cards: bounceTargets(G, pi), min: 1, max: 1 });
      await toHand(G, t, 'Love & Peace');
      if (vashOnField(G, pi)) { draw(G, pi, 1); log(G, 'Vash ist auf dem Feld: 1 Karte gezogen.'); }
      break;
    }
    case 'kopfgeld': { const o = p.deck.filter(x => archOf(x) === 'trigun' && isMon(x) && levelOf(x) <= 4); const [t] = await ask(G, pi, { type: 'pick', key: 'search', text: 'Kopfgeld: Monster suchen', cards: o, min: 1, max: 1 }); moveTo(p.deck, p.hand, t); log(G, `${nameOf(t)} auf die Hand.`); break; }
    case 'donut': { draw(G, pi, 2); if (G.winner != null) break; const [d] = await ask(G, pi, { type: 'pick', key: 'discard', text: 'Donut-Pause: 1 Karte abwerfen', cards: p.hand, min: 1, max: 1 }); moveTo(p.hand, p.grave, d); log(G, `${nameOf(d)} wird abgeworfen.`); break; }
    case 'rufghg': { const o = p.grave.filter(x => hasTag(x, 'ghg')); const [t] = await ask(G, pi, { type: 'pick', key: 'special', text: 'Ruf der Gung-Ho Guns', cards: o, min: 1, max: 1 }); p.grave.push(c); await specialSummon(G, pi, t, p.grave); return true; }
    case 'lostjuly': { const o = G.P[opp(pi)]; for (let i = 0; i < o.tz.length; i++) if (o.tz[i]) { const t = o.tz[i]; o.tz[i] = null; resetCard(t); o.grave.push(t); } log(G, 'Lost July zerstört alle gegnerischen Fallen.'); break; }
    case 'pizza': { const n = Math.min(2, distinctTurtles(G, pi)); draw(G, pi, n); log(G, `Pizza-Zeit: ${n} Karte(n) gezogen.`); break; }
    case 'kanal': { const o = [...p.hand, ...p.grave].filter(x => hasTag(x, 'turtle')); const [t] = await ask(G, pi, { type: 'pick', key: 'special', text: 'Aus der Kanalisation: Turtle beschwören', cards: o, min: 1, max: 1 }); p.grave.push(c); await specialSummon(G, pi, t, p.hand.includes(t) ? p.hand : p.grave); return true; }
    case 'dojo': {
      const o1 = p.deck.filter(x => hasTag(x, 'turtle')); if (o1.length) { const [t] = await ask(G, pi, { type: 'pick', key: 'search', text: 'Dojo: Turtle suchen', cards: o1, min: 1, max: 1 }); moveTo(p.deck, p.hand, t); }
      const o2 = p.deck.filter(x => C[x.id].kind === 'equip' && archOf(x) === 'tmnt'); if (o2.length) { const [t] = await ask(G, pi, { type: 'pick', key: 'search', text: 'Dojo: Ausrüstung suchen', cards: o2, min: 1, max: 1 }); moveTo(p.deck, p.hand, t); }
      if (p.hand.length) { const [d] = await ask(G, pi, { type: 'pick', key: 'discard', text: 'Dojo: 1 Karte abwerfen', cards: p.hand, min: 1, max: 1 }); moveTo(p.hand, p.grave, d); log(G, `${nameOf(d)} wird abgeworfen.`); }
      break;
    }
    case 'teamangriff': { const [t] = await ask(G, pi, { type: 'pick', key: 'bounce', text: 'Teamangriff: Monster des Gegners zerstören', cards: fieldMons(G, opp(pi)), min: 1, max: 1 }); const ev = { type: 'destroyEffect', by: pi, name: 'Teamangriff', victims: [t], action: {} }; await reactionWindow(G, opp(pi), ev); if (!ev.negated && fieldMons(G, t.ctrl).includes(t)) await destroy(G, t, 'effect', pi, ev.action); break; }
    case 'cowabunga': p.cowabunga = true; log(G, 'Cowabunga! Turtles +500 ATK bis Zugende.'); break;
  }
  p.grave.push(c);
  await pause(G);
  return true;
}

// Zündeffekte von Monstern/Ausrüstung auf dem Feld
function ignitions(G, pi) {
  const res = []; if (!inMain(G, pi)) return res;
  const p = G.P[pi], o = G.P[opp(pi)];
  for (const m of faceUpMons(G, pi)) {
    if (m.id === 'legato' && m.once.legato !== G.turn && faceUpMons(G, opp(pi)).concat(fieldMons(G, opp(pi))).some(x => !protectedFromTarget(G, x))) res.push({ card: m, key: 'legato', label: 'Legato: Monster festhalten' });
    if (m.id === 'caine' && m.once.caine !== G.turn) res.push({ card: m, key: 'caine', label: 'Caine: 400 Schaden' });
    if (m.id === 'baxter' && m.once.baxter !== G.turn && o.tz.some(Boolean) && p.hand.some(x => C[x.id].kind === 'equip')) res.push({ card: m, key: 'baxter', label: 'Baxter: Falle zerstören' });
    if (m.id === 'donnie' && m.equip && m.equip.id === 'bostab' && m.once.bo !== G.turn && o.tz.some(Boolean)) res.push({ card: m, key: 'bostab', label: 'Bo-Stab: Falle zerstören' });
    if (m.isBoss && m.equip && m.equip.id === 'angelarm' && fieldMons(G, opp(pi)).length) res.push({ card: m, key: 'angelarm', label: 'Angel Arm auslösen' });
    if (m.isBoss && canTransform(G, pi)) res.push({ card: m, key: 'transform', label: 'Verwandeln' });
  }
  return res;
}
function canTransform(G, pi) {
  const b = bossOf(G, pi); if (!b || b.side !== 'front' || !inMain(G, pi)) return false;
  if (b.id === 'vash') return graveMons(G) >= G.set.vashN;
  if (b.id === 'splinter') { if (G.set.splinterGrave) { const ids = new Set([...faceUpMons(G, pi), ...G.P[pi].grave].filter(c => hasTag(c, 'turtle')).map(c => c.id)); return ids.size >= G.set.splinterN; } return distinctTurtles(G, pi) >= G.set.splinterN; }
  return false;
}
async function ignite(G, pi, card, key) {
  const p = G.P[pi], o = G.P[opp(pi)];
  if (!ignitions(G, pi).some(x => x.card === card && x.key === key)) return false;
  switch (key) {
    case 'transform': card.side = 'back'; G.stats.flip[pi]++; log(G, `VERWANDLUNG! ${C[card.id].front.name} wird zu ${nameOf(card)}!`); break;
    case 'legato': { const opts = fieldMons(G, opp(pi)).filter(x => !protectedFromTarget(G, x)); const [t] = await ask(G, pi, { type: 'pick', key: 'lock', text: 'Legato: Welches Monster festhalten?', cards: opts, min: 1, max: 1 }); card.once.legato = G.turn; t.lockedBy = card.uid; log(G, `Legato hält ${t.faceUp ? nameOf(t) : 'ein verdecktes Monster'} fest.`); break; }
    case 'caine': card.once.caine = G.turn; card.noAttack = G.turn; damage(G, opp(pi), 400, 'Caine'); break;
    case 'baxter': case 'bostab': {
      if (key === 'baxter') { const eq = p.hand.filter(x => C[x.id].kind === 'equip'); const [d] = await ask(G, pi, { type: 'pick', key: 'discardEquip', text: 'Baxter: Ausrüstung abwerfen', cards: eq, min: 1, max: 1 }); moveTo(p.hand, p.grave, d); card.once.baxter = G.turn; }
      else card.once.bo = G.turn;
      const [t] = await ask(G, pi, { type: 'pick', key: 'trapzone', text: 'Welche gesetzte Karte zerstören?', cards: o.tz.filter(Boolean), min: 1, max: 1, hidden: true });
      const i = o.tz.indexOf(t); o.tz[i] = null; resetCard(t); o.grave.push(t); log(G, `${nameOf(t)} in der Fallenzone wird zerstört.`); break;
    }
    case 'angelarm': {
      const victims = fieldMons(G, opp(pi)); const eq = card.equip; card.equip = null; resetCard(eq); p.grave.push(eq); card.noAttack = G.turn;
      log(G, 'ANGEL ARM wird ausgelöst!');
      const ev = { type: 'destroyEffect', by: pi, name: 'Angel Arm', victims, action: {} };
      await reactionWindow(G, opp(pi), ev);
      if (!ev.negated) for (const v of victims) if (fieldMons(G, v.ctrl).includes(v)) await destroy(G, v, 'effect', pi, ev.action);
      break;
    }
  }
  await pause(G); return true;
}

// ---------- Kampf ----------
function maxAttacks(G, c) { let n = 1; if (c.isBoss && c.id === 'vash' && c.side === 'back') n = 2; return n + (c.extraAtk === G.turn ? 1 : 0); }
function canAttack(G, pi, c) {
  if (G.winner != null || G.cur !== pi || G.phase !== 'battle' || G.endBattle) return false;
  if (!fieldMons(G, pi).includes(c) || !c.faceUp || c.pos !== 'atk' || c.lockedBy || c.noAttack === G.turn) return false;
  return c.attacks < maxAttacks(G, c);
}
function attackTargets(G, pi) { const t = fieldMons(G, opp(pi)); return t.length ? t : ['direct']; }
function piercing(c) { return c.id === 'raidei' || (c.equip && c.equip.id === 'punisher' && c.id === 'wolfwood') || (c.equip && c.equip.id === 'sai' && c.id === 'raph'); }

async function battleDamage(G, to, amount, action, src) {
  const ev = { type: 'damage', to, amount, action };
  await reactionWindow(G, to, ev);
  damage(G, to, ev.amount, src);
}
async function attack(G, pi, a, target) {
  if (!canAttack(G, pi, a)) return false;
  const valid = attackTargets(G, pi); if (!valid.includes(target)) return false;
  const action = {}; a.attacks++;
  const dpi = opp(pi);
  const tName = target === 'direct' ? `${G.P[dpi].label} direkt` : (target.faceUp ? nameOf(target) : 'ein verdecktes Monster');
  log(G, `${nameOf(a)} greift ${tName} an.`);
  if (a.id === 'bebop') G.bebopLock = true;
  await pause(G);
  const ev = { type: 'attack', attacker: a, target: target === 'direct' ? null : target, by: pi, action };
  await reactionWindow(G, dpi, ev);
  if (ev.negated || G.winner != null || !fieldMons(G, pi).includes(a)) { G.bebopLock = false; return true; }
  let flipped = false;
  if (target !== 'direct') { if (!fieldMons(G, dpi).includes(target)) { G.bebopLock = false; return true; } if (!target.faceUp) { target.faceUp = true; flipped = true; log(G, `Das verdeckte Monster ist ${nameOf(target)}.`); } }
  let av = atkOf(G, a); if (a.id === 'raph' && target !== 'direct') av += 500;
  if (hasTag(a, 'turtle')) { G.stats.turtleAtk = G.stats.turtleAtk || []; G.stats.turtleAtk.push(av); }
  let killedTarget = false, killedAtt = false;
  if (target === 'direct') {
    await battleDamage(G, dpi, av, action, nameOf(a));
  } else if (target.pos === 'atk') {
    const tv = atkOf(G, target);
    if (av > tv) { await battleDamage(G, dpi, av - tv, action, 'Kampf'); killedTarget = true; }
    else if (av < tv) { await battleDamage(G, pi, tv - av, action, 'Kampf'); killedAtt = true; }
    else if (av > 0) { killedTarget = killedAtt = true; }
  } else {
    const dv = defOf(G, target);
    if (av > dv) { killedTarget = true; if (piercing(a)) await battleDamage(G, dpi, av - dv, action, 'Durchschlag'); }
    else if (av < dv) await battleDamage(G, pi, dv - av, action, 'Abprall');
  }
  if (G.winner != null) { G.bebopLock = false; return true; }
  let destroyedT = false;
  if (killedTarget && fieldMons(G, dpi).includes(target)) destroyedT = (await destroy(G, target, 'battle', pi, action)) === true;
  if (killedAtt && fieldMons(G, pi).includes(a)) await destroy(G, a, 'battle', dpi, action);
  if (flipped && target.id === 'rem') { const q = G.P[dpi]; const s = q.deck.find(x => x.id === 'siegel'); if (s) { moveTo(q.deck, q.hand, s); log(G, 'Rem Saverem (FLIP): Siegel auf die Hand.'); } }
  G.bebopLock = false;
  if (G.winner != null) return true;
  // Auslöser beim Zerstören
  if (destroyedT && fieldMons(G, pi).includes(a)) {
    const p = G.P[pi];
    if (a.id === 'monev') damage(G, dpi, 300, 'Monev');
    if (a.isBoss && a.id === 'vash' && a.side === 'back') damage(G, dpi, 500, 'Humanoid Typhoon');
    if (a.equip && a.equip.id === 'nunchaku' && a.id === 'mikey') { draw(G, pi, 1); log(G, 'Nunchaku: 1 Karte gezogen.'); }
    if (a.equip && a.equip.id === 'katanas' && a.id === 'leo' && a.once.katana !== G.turn) { a.once.katana = G.turn; a.extraAtk = G.turn; log(G, 'Katanas: Leonardo darf erneut angreifen.'); }
    if (a.id === 'wolfwood' && !a.equip) { const pun = p.deck.find(x => x.id === 'punisher'); if (pun && await ask(G, pi, { type: 'yesno', key: 'punisher', text: 'Wolfwood: Punisher aus dem Deck anlegen?' })) { moveTo(p.deck, [], pun); resetCard(pun); pun.faceUp = true; a.equip = pun; log(G, 'Wolfwood legt den Punisher an.'); } }
  }
  await pause(G);
  return true;
}

// ---------- Zugablauf ----------
async function startTurn(G) {
  G.turn++; const p = G.P[G.cur];
  for (const q of G.P) { q.specials = 0; q.cowabunga = false; }
  p.normal = false; G.endBattle = false; G.bebopLock = false;
  for (const m of fieldMons(G, G.cur)) m.attacks = 0;
  G.phase = 'draw';
  log(G, `— Zug ${G.turn}: ${p.label} —`);
  if (!(G.turn === 1)) { draw(G, G.cur, 1); }
  G.phase = 'main1'; changed(G);
}
function toBattle(G) { if (G.phase === 'main1' && G.turn > 1) { G.phase = 'battle'; changed(G); return true; } return false; }
function toMain2(G) { if (G.phase === 'battle' || G.phase === 'main1') { G.phase = 'main2'; changed(G); return true; } return false; }
async function endTurn(G) {
  G.phase = 'end';
  for (const q of G.endQueue.splice(0)) {
    const p = G.P[q.pi];
    if (p.grave.includes(q.card) && canSpecial(G, q.pi) && freeMZ(G, q.pi) >= 0) await specialSummon(G, q.pi, q.card, p.grave);
  }
  for (const q of G.P) q.cowabunga = false;
  if (G.turn >= G.set.maxTurns && G.winner == null) { G.winner = -1; G.endReason = 'Zuglimit erreicht (Unentschieden)'; log(G, G.endReason); }
  G.cur = opp(G.cur); changed(G);
}
async function runGame(G) {
  while (G.winner == null) {
    await startTurn(G);
    if (G.winner != null) break;
    await G.ctrl[G.cur].takeTurn(G, G.cur);
    if (G.winner != null) break;
    await endTurn(G);
  }
  changed(G);
  return G;
}

// Liste aller möglichen Aktionen (für UI und KI)
function actions(G, pi) {
  const res = []; if (G.winner != null || G.cur !== pi) return res;
  const p = G.P[pi];
  if (G.phase === 'main1' || G.phase === 'main2') {
    for (const c of p.hand) {
      if (canNormal(G, pi, c)) { res.push({ card: c, label: 'Beschwören', run: () => normalSummon(G, pi, c, false) }); res.push({ card: c, label: 'Verdeckt setzen', run: () => normalSummon(G, pi, c, true) }); }
      if (canSpell(G, pi, c)) res.push({ card: c, label: C[c.id].kind === 'equip' ? 'Ausrüsten' : (c.id === 'siegel' && p.bossOn ? 'Abwerfen & 1 ziehen' : 'Aktivieren'), run: () => playSpell(G, pi, c) });
      if (canSetTrap(G, pi, c)) res.push({ card: c, label: 'Falle setzen', run: () => setTrap(G, pi, c) });
    }
    for (const m of fieldMons(G, pi)) {
      if (canFlipSummon(G, pi, m)) res.push({ card: m, label: 'Aufdecken (Flippbeschwörung)', run: () => flipSummon(G, pi, m) });
      if (canChangePos(G, pi, m)) res.push({ card: m, label: m.pos === 'atk' ? 'In Verteidigung' : 'In Angriff', run: () => changePos(G, pi, m) });
    }
    for (const ig of ignitions(G, pi)) res.push({ card: ig.card, label: ig.label, run: () => ignite(G, pi, ig.card, ig.key) });
  }
  if (G.phase === 'battle') for (const m of fieldMons(G, pi)) if (canAttack(G, pi, m)) res.push({ card: m, label: 'Angreifen', attack: true });
  return res;
}

const API = { C, DECKS, newGame, runGame, actions, attack, attackTargets, canAttack, toBattle, toMain2, atkOf, defOf, nameOf, levelOf, D, isMon, hasTag, archOf,
  fieldMons, faceUpMons, tributesFor, graveTotal, graveMons, bossOf, distinctTurtles, canSpecial, freeMZ, freeTZ, opp, normalSummon, playSpell, setTrap, flipSummon, changePos, ignite, ignitions,
  canNormal, canSpell, canSetTrap, equipTargets, bounceTargets, canTransform };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.TCG = API;
})(typeof window !== 'undefined' ? window : globalThis);
