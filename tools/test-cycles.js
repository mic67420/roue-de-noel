// v3.150 : chaque joueur fait tous les mini-jeux dans un ordre aléatoire (cycles), difficulté adultes +25 % au cycle 2 puis +10 % par cycle.
const { charger } = require('./_faux-navigateur.js');
const T = charger(null, 'mjChoisir,mjMult,mjLocal,MJ,mjNew,mjcNew,mjkNew,mjtNew,mjsNew,mjsVit,mjpV,mjgV,mjqNew,mjListe');
let ok = true;
const nb = T.mjListe().length, vus = [];
for (let c = 1; c <= 4; c++) {
  const ids = [];
  for (let i = 0; i < nb; i++) { const j = T.mjChoisir(0); ids.push(j.id); if (T.MJ.cyc !== c) { ok = false; console.log('mauvais cycle', T.MJ.cyc, c); } }
  const tous = new Set(ids).size === nb;
  const prem = vus.length ? ids[0] !== vus[vus.length - 1] : true;
  if (!tous || !prem) { ok = false; console.log('cycle', c, ids, tous, prem); }
  vus.push(...ids);
}
T.mjLocal.lst = []; T.mjLocal.cyc = [];
// un autre joueur a sa propre liste
T.mjChoisir(1); const c1 = T.MJ.cyc; T.mjChoisir(2);
if (c1 !== 1 || T.mjLocal.cyc[1] !== 1 || T.mjLocal.cyc[2] !== 1) { ok = false; console.log('listes séparées', T.mjLocal.cyc); }
// multiplicateurs : 1, 1.25, 1.375, 1.5125
const m = [1, 2, 3, 4].map(T.mjMult), att = [1, 1.25, 1.375, 1.5125];
if (m.some((x, i) => Math.abs(x - att[i]) > 1e-9)) { ok = false; console.log('multiplicateurs', m); }
// effet sur les jeux : adultes plus durs, Alix inchangé
const mesure = k => { T.MJ.k = k; return { tr: T.mjNew(false).base, ca: T.mcNew ? 0 : T.mjcNew(false).vy0, pont: T.mjpV(30, false), luge: T.mjgV(30, false), saut: T.mjsVit({ t: 30, D: 60, easy: false }), alixTr: T.mjNew(true).base, alixLuge: T.mjgV(30, true) }; };
const a = mesure(1), b = mesure(1.25);
for (const k of ['tr', 'ca', 'pont', 'luge', 'saut']) if (Math.abs(b[k] / a[k] - 1.25) > 1e-6) { ok = false; console.log('jeu', k, a[k], b[k]); }
if (a.alixTr !== b.alixTr || a.alixLuge !== b.alixLuge) { ok = false; console.log('Alix a changé'); }
T.MJ.k = 1.25; const kb = T.mjkNew(false), tv = T.mjtNew(false); T.MJ.k = 1;
if (!(kb.balls < 9 && kb.D === 60 && tv.D === 60)) { ok = false; console.log('catapulte/traversée', kb.balls, kb.D, tv.D); }
// clocher : 15 étages au cycle 1, 25 au cycle 2, puis +10 %
const et = c => { T.MJ.cyc = c; return T.mjqNew(false).N; };
const e = [1, 2, 3, 4].map(et); T.MJ.cyc = 1;
if (e.join() !== '15,25,28,30' || T.mjqNew(true).N !== 8) { ok = false; console.log('étages', e); }
console.log('Cycles de mini-jeux (ordre aléatoire, +25 % puis +10 %), clocher 15/25/28/30 étages :', ok ? 'OK' : 'ÉCHEC');
if (!ok) process.exit(1);
