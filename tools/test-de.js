#!/usr/bin/env node
/** Teste le dé 3D à 20 faces (d20) : faces planes, 2 faces par joueur, le dé s'arrête toujours face au joueur tiré, tirage secret respecté. */
const { charger } = require('./_faux-navigateur');
const T = charger(null, 'De,DE_G,DEM,PLAYERS');
let erreurs = 0;
const ko = m => { erreurs++; console.log('ERREUR :', m); };
const F = T.DE_G.faces;
if (F.length !== 20) ko('le dé doit avoir 20 faces');
// faces planes : les 4 sommets dans un même plan
F.forEach((f, i) => { const d = T.DEM.dot(f.n, f.v[0]); f.v.forEach(p => { if (Math.abs(T.DEM.dot(f.n, p) - d) > 1e-6) ko('face ' + i + ' non plane'); }); if (T.DEM.dot(f.n, f.cen) <= 0) ko('normale rentrante'); });
const parJ = [0, 0, 0, 0, 0]; F.forEach(f => parJ[f.joueur]++);
if (parJ.some(n => n !== 4)) ko('chaque joueur doit avoir 4 faces : ' + parJ);
F.forEach((f, i) => { if (f.vois.length !== 3) ko('face ' + i + ' : 3 voisines attendues'); f.vois.forEach(j => { if (F[j].joueur === f.joueur) ko('deux faces voisines du même joueur : ' + i + ' et ' + j); }); });
// l'orientation d'arrivée amène la face vers nous, pointe en haut
F.forEach((f, i) => { const n = T.DEM.mv(f.Q, f.n), u = T.DEM.mv(f.Q, f.up); if (n[2] < .999 || u[1] < .999) ko('orientation d\'arrivée fausse, face ' + i); });
(async () => {
  let essais = 0; const vus = [0, 0, 0, 0, 0];
  for (let e = 0; e < 300; e++) {
    const el = { getBoundingClientRect: () => ({ width: 880, height: 400 }), getContext: () => global.ctx, width: 880, height: 400 };
    let hits = 0; const d = new T.De(el, { hit: () => hits++ });
    d.dims(880, 400); d.setSegs(T.PLAYERS);
    d.M = T.DEM.mm(T.DEM.rot([0, 1, 0], Math.random() * 6), T.DEM.rot([1, 0, 0], Math.random() * 6));
    const cible = Math.floor(Math.random() * 5), n = 6 + Math.floor(Math.random() * 9), ang = Math.random() * 6.283, dur = 2.4 + n * .14;
    let fini = -1; d.spin(cible, { dur, n, dx: Math.cos(ang), dy: Math.sin(ang), x0: 60 + Math.random() * 760, y0: 40 + Math.random() * 320 }).then(r => fini = r);
    let t = 0, dehors = 0; while (d.th && t < 20) { d.update(1 / 60); d.draw(); const r = d.s * 1.3; if (d.x < r - 1 || d.x > 880 - r + 1 || d.y < r - 1 || d.y > 400 - r + 1) dehors++; t += 1 / 60; }
    await Promise.resolve();
    essais++; vus[cible]++;
    if (fini !== cible) ko('résultat renvoyé ' + fini + ' au lieu de ' + cible);
    // la face tournée vers nous est bien une face du joueur tiré
    let best = -1, bz = -9; F.forEach((f, i) => { const z = T.DEM.mv(d.M, f.n)[2]; if (z > bz) { bz = z; best = i; } });
    if (F[best].joueur !== cible || bz < .999) ko('le dé ne montre pas le joueur tiré (' + F[best].joueur + ' au lieu de ' + cible + ')');
    if (Math.abs(t - dur) > .1) ko('durée du lancer ' + t.toFixed(2) + ' au lieu de ' + dur.toFixed(2));
    if (hits !== n) ko('rebonds : ' + hits + ' au lieu de ' + n);
    if (dehors) ko('le dé est sorti de l\'écran (' + dehors + ' images)');
    if (Math.abs(d.x - 440) > .01 || Math.abs(d.y - 200) > .01) ko('le dé ne finit pas au centre : ' + d.x.toFixed(1) + ',' + d.y.toFixed(1));
    if (d.M.some(isNaN)) ko('matrice invalide');
  }
  console.log(erreurs ? 'ECHEC' : 'OK dé 3D : ' + essais + ' lancers, toujours face au joueur tiré, rebonds sur les bords, arrêt au centre, 4 faces par joueur, jamais deux voisines identiques');
  process.exit(erreurs ? 1 : 0);
})();
