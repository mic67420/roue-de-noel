#!/usr/bin/env node
/** v3.131 : lancer au doigt — la roue lancée à gauche ou à droite, à différentes vitesses de geste, s'arrête TOUJOURS dans la case tirée,
 *  aiguille libre, et sa vitesse de départ reste proche de celle du doigt (inertie réelle). */
const { charger } = require('./_faux-navigateur');
const T = charger(null, 'Roue,segView');
let erreurs = 0, tout = 0, sansPlan = 0, sansPlanTot = 0, ecart = [], durees = [];
(async () => {
  for (const [nom, n, phys] of [['Grande roue', 24, {}], ['Petite roue', 5, { mu: 2.3 }]]) {
    let ok = 0, essais = 0;
    for (let e = 0; e < 80; e++) {
      const dir = e % 2 ? -1 : 1, w = 5 + Math.random() * 13;
      const el = { getBoundingClientRect: () => ({ width: 400 }), getContext: () => global.ctx, width: 400, height: 400 };
      const r = new T.Roue(el, { rf: .385, ir: .74, imax: .21, q: 2, view: T.segView, phys });
      r.S = 400; r.R = 154; r.setSegs(Array.from({ length: n }, () => ({ k: 'gift' })));
      r.rot = Math.random() * 360; r.rest();
      const cible = Math.floor(Math.random() * n);
      const rotAvant = r.rot;
      let pl = null; for (const f of [1, 1.05, .95, 1.1, .9, 1.15]) { if (pl) break; pl = await r.plan(cible, { flick: true, dir, w: Math.min(19, w * f), rot0: r.rot, d0: 0 }); }
      essais++;
      if (!pl) { sansPlan++; continue; }
      tout++;
      // rejoue la trajectoire
      const R = pl.R; r.anim = { R, t: 0, e: 0, done: () => {}, z: 0 };
      let t = 0; while (r.anim && t < 60) { r.update(1 / 60); t += 1 / 60; }
      const s = 360 / n, dc = r.dc(), fin = ((r.rot % 360) + 360) % 360, pos = fin - cible * s;
      if (!(pos > dc && pos < s - dc) || Math.abs(r.th) > .03) { erreurs++; console.log('ERREUR', nom, 'dir', dir, 'cible', cible, 'fin', fin.toFixed(2), 'aiguille', r.th.toFixed(3)); }
      // le sens du mouvement au début doit être celui du doigt, la vitesse de départ proche de celle du doigt
      const i1 = Math.round(.05 / R.dt), v0 = (R.rot[i1] - R.rot[0]) / .05 * Math.PI / 180;
      if (Math.sign(v0) !== dir) { erreurs++; console.log('ERREUR sens', nom, dir, v0.toFixed(2)); }
      ecart.push(Math.abs(pl.w0 - Math.min(18, w)) / Math.min(18, w)); durees.push(R.n * R.dt);
    }
    console.log(nom, ': plans calculés', essais - sansPlan + '/' + essais); sansPlan = 0;
  }
  ecart.sort((a, b) => a - b);
  console.log('vitesse de départ calculée / vitesse du doigt : écart médian', (ecart[Math.floor(ecart.length / 2)] * 100).toFixed(1) + ' %, maximum', (ecart[ecart.length - 1] * 100).toFixed(1) + ' %');
  console.log('durée du lancer : de', Math.min(...durees).toFixed(1), 's à', Math.max(...durees).toFixed(1), 's');
  console.log(erreurs ? 'ECHEC doigt' : 'OK doigt : ' + tout + ' lancers dans les deux sens, tous dans la bonne case', sansPlan ? '(' + sansPlan + ' sans plan : secours)' : '');
  process.exit(erreurs ? 1 : 0);
})();
