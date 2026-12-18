const { makeHost } = require('./public/host.js');
let games = 0, errors = 0;
async function one(seed) {
  return new Promise((done) => {
    let H; let steps = 0;
    const act = (seat) => {
      const v = H.view(seat); if (!v) return; global.LAST = JSON.stringify({seat,cur:v.cur,phase:v.phase,canAct:v.canAct,prompt:v.prompt&&[v.prompt.type,v.prompt.key,v.prompt.min,v.prompt.max,v.prompt.cards.length],busy:v.busy,acts:v.actions.map(a=>a.label)});
      if (v.winner != null) return;
      // Sicherheitscheck: gegnerische Hand/verdeckte Karten dürfen nicht sichtbar sein
      const opp = v.players[1 - seat];
      for (const t of opp.tz) if (t && !t.hidden) throw new Error('Leck: gegnerische Falle sichtbar');
      for (const m of opp.mz) if (m && !m.faceUp && !m.hidden) throw new Error('Leck: verdecktes Monster sichtbar');
      if (v.prompt) {
        const p = v.prompt; let value;
        if (p.type === 'yesno') value = Math.random() < 0.6;
        else if (p.type === 'reaction') value = Math.random() < 0.5 && p.options[0] ? p.options[0].uid : null;
        else value = p.cards.slice(0, p.min).map(c => c.uid);
        setTimeout(() => H.handle(seat, { t: 'answer', id: p.id, value }), 0); return;
      }
      if (!v.canAct) return;
      ++steps;
      const r = Math.random();
      if (v.phase === 'battle' && v.actions.some(a => a.attack) && r < 0.8) {
        const a = v.actions.find(a => a.attack); const t = v.attackTargets[Math.floor(Math.random() * v.attackTargets.length)];
        setTimeout(() => H.handle(seat, { t: 'attack', a: a.uid, target: t }), 0); return;
      }
      const nonAtk = v.actions.filter(a => !a.attack);
      if (nonAtk.length && r < 0.7 && steps < 6000) { const a = nonAtk[Math.floor(Math.random() * nonAtk.length)]; setTimeout(() => H.handle(seat, { t: 'act', i: a.i }), 0); return; }
      const p = v.phase === 'main1' && v.turn > 1 ? 'battle' : v.phase === 'battle' ? 'main2' : 'end';
      setTimeout(() => H.handle(seat, { t: 'phase', p }), 0);
    };
    H = makeHost({ decks: ['trigun', 'tmnt'], names: ['A', 'B'], seats: ['human', 'human'], settings: {}, aiDelay: 0, stepDelay: 0,
      emit: (s) => { try { act(s); } catch (e) { errors++; console.error(e.message); H.stop(); } } });
    global.HH = H; H.start().then(() => { games++; if (H.error) { errors++; console.error('ERR', H.error); } done(H.G); });
  });
}
(async () => { const t = Date.now(); setInterval(()=>{ console.log('STATE', global.LAST); }, 4000); for (let i = 0; i < 40; i++) { const G = await one(i); if (i < 3) console.log('Spiel', i, 'Züge', G.turn, G.endReason); } console.log({ games, errors, sek: (Date.now() - t) / 1000 }); process.exit(0); })();
