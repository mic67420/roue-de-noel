// Teste les règles des mini-jeux sans écran : un joueur qui esquive doit gagner, un joueur immobile doit perdre.
const { charger } = require('./_faux-navigateur.js');
const T = charger(null, 'mjdNew,mjdUpdate,mjcNew,mjcUpdate,mjtNew,mjtUpdate,mjtHop,mjpNew,mjpUpdate,mjpLane,mjgNew,mjgUpdate,mjgLane,mjgMove,mjkNew,mjkUpdate,mjkTir,mjkPos,mjeNew,mjeUpdate,mjeDrop,mz7New,mz7Update,mz7Case,mz7Plan,mz7Reach,mz7Mask,mz7Covers,mz7Tap,mz7Rb,mz7Drag,mz7Up,mz7Geo,MZ7,mz3PhaseErr,mz4New,mz4Update,mz4Tourne,mz4Plan,mz4Solved,mz4Gen,mz4Trace,mz2New,mz2Update,mz2Tourne,mz2Plan,mz2Solved,mz2Gen,mz2Check,mz2TrapHit,mz2Flood0,mz1New,mz1Update,mz1Solve,mz1Deplace,mjChoisir,MZ3,MZ3_PEGS,mz3Gen,mz3New,mz3Update,mz3Place,mz3Test,mz3Rel,mz3Prof,mz3Phase,mz3Gear,mz3Applique,mz3Phys,mz3Coince,mz3Topo,MJ');
let ok = true;
const dt = 1 / 60;
// --- mini-jeu 2 : les cadeaux qui tombent ---
function jouerC(easy, bot) {
  const s = T.mjcNew(easy); let n = 0; const CATCH = .76;
  while (!s.done && n++ < 60 * 80) {
    if (bot) {
      const vy = s.vy0 * (1 + .45 * Math.min(1, s.t / s.D));
      let cible = null, meilleur = 1e9;
      for (const o of s.obj) {
        if (o.done || o.kind === 'mauvais' || o.kind === 'eclair' || o.kind === 'meteo') continue;
        const ta = (CATCH - o.y) / vy, dx = Math.abs(o.x + (o.dx || 0) * ta - s.x);
        if (dx / s.maxV > ta + .02) continue;
        if (ta < meilleur) { meilleur = ta; cible = o; }
      }
      let tx = cible ? cible.x : s.x;
      // éviter les mauvais objets qui arrivent sur le sac
      for (const o of s.obj) {
        if (o.done || (o.kind !== 'mauvais' && o.kind !== 'eclair' && o.kind !== 'meteo')) continue;
        const ta = (CATCH - o.y) / vy;
        if (ta < .6 && Math.abs(o.x + (o.dx || 0) * ta - tx) < s.hw + .05) { tx = o.x + (o.dx || 0) * ta + (o.x > .5 ? -1 : 1) * (s.hw + .09); }
      }
      s.tx = Math.max(.04, Math.min(.96, tx));
    }
    T.mjcUpdate(s, dt);
  }
  return s;
}
for (const easy of [false, true]) {
  let gagnes = 0, N = 60, perdusIdle = 0;
  for (let i = 0; i < N; i++) { if (jouerC(easy, true).done === 'win') gagnes++; if (jouerC(easy, false).done !== 'win') perdusIdle++; }
  const bon = gagnes >= N * (easy ? .9 : .4) && perdusIdle >= N * (easy ? .25 : .9);
  console.log(`Cadeaux qui tombent, ${easy ? 'Alix (facile)' : 'adultes     '} : un joueur qui joue bien gagne ${gagnes}/${N} fois ; un joueur immobile perd ${perdusIdle}/${N} fois`, bon ? 'OK' : 'ÉCHEC');
  if (!bon) ok = false;
}

// --- La grande traversée : un robot qui saute quand la voie est libre gagne ; un joueur immobile ne gagne jamais ---
function mjtX(R, o, t) {
  if (o.rl) { const r = o.rail, ph = (((t + R.rail.ph) % r.T) + r.T) % r.T, u = (ph - r.warn) / r.pass; if (u < 0 || u > 1) return -99; return 3 + R.dir * (-r.dist / 2 + r.dist * u + (o.off || 0)); }
  const P = 24; return -9 + ((((o.x0 + R.dir * o.v * t) % P) + P) % P); }
function traversee(easy, bot) {
  const s = T.mjtNew(easy); let n = 0;
  while (!s.done && n++ < 60 * 150) {
    if (bot && !s.hop && s.stun <= 0) {
      const nr = s.rows[s.r + 1];
      let ok2 = true;
      if (nr && nr.rail) { const Q = nr.rail, ph = (((s.t + Q.ph) % Q.T) + Q.T) % Q.T; if (ph < Q.end + .1 || ph > Q.T - .5) ok2 = false; }
      else if (nr && nr.t === 'lane') {
        for (const o of nr.objs) for (let k = 0; k <= 12; k++) {
          const tt = s.t + k * .03 + .02 + (nr.rail ? .25 : 0);
          if (Math.abs(mjtX(nr, o, tt) - s.c) < o.hw + .55) ok2 = false;
        }
      } else if (nr && nr.t === 'safe' && nr.blk.some(b => b.c === s.c)) {
        const cur = s.rows[s.r], libre = c => !(cur.blk || []).some(b => b.c === c), d = (s.c < 3 ? [1, -1] : [-1, 1]).find(d => s.c + d >= 0 && s.c + d <= 6 && libre(s.c + d) && !nr.blk.some(b => b.c === s.c + d)) || (s.c < 3 ? 1 : -1); T.mjtHop(s, d, 0); ok2 = false;
      }
      if (ok2) T.mjtHop(s, 0, 1);
    }
    T.mjtUpdate(s, dt);
  }
  return s;
}
for (const easy of [false, true]) {
  const N = 40; let g = 0, idle = 0;
  for (let i = 0; i < N; i++) { if (traversee(easy, true).done === 'win') g++; if (traversee(easy, false).done !== 'win') idle++; }
  const bon = easy ? (g === N && idle === N) : (g >= N * .15 && idle === N);
  console.log(`Traversée, ${easy ? 'Alix (facile)' : 'adultes     '} : un joueur qui saute bien gagne ${g}/${N} fois ; un joueur immobile ne gagne jamais ${idle}/${N}`, bon ? 'OK' : 'ÉCHEC');
  if (!bon) ok = false;
}

// --- Catapulte : un robot qui calcule la trajectoire gagne ; un joueur qui ne tire pas ne gagne jamais ---
function catapulte(easy, bot, bruit) {
  const s = T.mjkNew(easy); s.W = 1080; s.H = 720; let n = 0, prochain = 0;
  const G = 1100, K = 7.6, Lx = 1080 * .16 - (245 / 235 * 216) * .5 + (245 / 235 * 216) * .2, Ly = 648 - 216 + 216 * .09;
  while (!s.done && n++ < 60 * 90) {
    if (bot && !s.ball && s.balls > 0 && s.t >= prochain) {
      const cible = s.gifts.find(g => g.st === 'on');
      if (cible) {
        let best = null;
        for (const v of [900, 1000, 800]) for (let T2 = .4; T2 < 1.8; T2 += .02) {
          const p = T.mjkPos(s, cible, s.t + T2, 1080, 720);
          const vx = (p.x - Lx) / T2, vy = (p.y - Ly - .5 * G * T2 * T2) / T2;
          const sp = Math.hypot(vx, vy);
          if (sp <= 150 * K && sp > 300) { best = [vx, vy]; break; }
        }
        if (best) { const b = bruit || 0; T.mjkTir(s, -best[0] / K + (Math.random() - .5) * b, -best[1] / K + (Math.random() - .5) * b); }
        prochain = s.t + .3;
      }
    }
    T.mjkUpdate(s, dt);
  }
  return s;
}
for (const easy of [false, true]) {
  const N = 30; let g = 0, idle = 0, bruit = 0;
  for (let i = 0; i < N; i++) { if (catapulte(easy, true, 0).done === 'win') g++; if (catapulte(easy, false).done !== 'win') idle++; if (catapulte(easy, true, 60).done === 'win') bruit++; }
  const bon = easy ? (g >= N * .9 && idle === N) : (g >= N * .8 && idle === N && bruit <= N);
  console.log(`Catapulte, ${easy ? 'Alix (facile)' : 'adultes     '} : un joueur précis gagne ${g}/${N} fois, un joueur approximatif ${bruit}/${N} ; un joueur qui ne tire pas perd ${idle}/${N}`, bon ? 'OK' : 'ÉCHEC');
  if (!bon) ok = false;
}
if (!ok) { console.error('ÉCHEC mini-jeu'); process.exit(1); }


// --- mini-jeu : le pont de glace (jeu de réflexe, défilement automatique) ---
{
  const dtp = 1 / 60;
  function partiePont(easy, mode) {   // 'bot' voit les dalles fragiles ; 'hasard' change de voie au hasard ; 'idle' ne bouge pas
    const s = T.mjpNew(easy); let n = 0, prochain = 0;
    while (!s.done && n++ < 60 * 400) {
      if (mode === 'bot' && s.nk <= s.last) {
        const R = s.rows[s.nk];
        if (R.sl && R.sl[s.lane].bad && !R.sl[s.lane].gone) { const c = R.sl.findIndex(x => !x.bad || x.gone); T.mjpLane(s, c < 0 ? 1 : c); }
      } else if (mode === 'hasard' && s.t >= prochain) { T.mjpLane(s, Math.floor(Math.random() * 3)); prochain = s.t + .25; }
      T.mjpUpdate(s, dtp); s.ev.length = 0;
    }
    return s;
  }
  let b = 0, idle = 0, hasard = 0, ch = 0; const N = 40;
  for (let i = 0; i < N; i++) {
    if (partiePont(false, 'bot').done === 'win') b++;
    if (partiePont(false, 'idle').done === 'lose') idle++;
    if (partiePont(false, 'hasard').done === 'win') hasard++;
  }
  let a = 0, ai = 0; for (let i = 0; i < N; i++) { const x = partiePont(true, 'idle'); if (x.done === 'win') a++; ch += x.chutes; if (partiePont(true, 'bot').done === 'win') ai++; }
  const bon = b === N && idle >= N * .95 && hasard <= N * .5 && a === N && ai === N && ch > 0;
  console.log(`Pont de glace (réflexe) : adultes réactifs ${b}/${N} gagnent, immobiles perdent ${idle}/${N}, au hasard gagnent ${hasard}/${N} ; Alix immobile gagne ${a}/${N} (plus garanti : 6 cœurs) (${ch} chutes), réactif ${ai}/${N}`, bon ? 'OK' : 'ÉCHEC');
  if (!bon) process.exitCode = 1;
  // dalle fragile : cœur perdu, dalle disparue, la partie continue
  const s = T.mjpNew(false); s.rows[1].sl.forEach((x, i) => { x.bad = i === 1; });
  for (let i = 0; i < 90; i++) T.mjpUpdate(s, dtp);
  const chute = s.lives === 2 && s.rows[1].sl[1].gone && !s.done && s.chutes === 1;
  console.log('Pont de glace, dalle fragile (cœur perdu, dalle disparue, la partie continue) :', chute ? 'OK' : 'ÉCHEC', s.lives, s.chutes, s.done);
  if (!chute) process.exitCode = 1;
}

// --- mini-jeu : la descente en luge (réflexe, parcours aléatoire) ---
{
  const dtg = 1 / 60;
  function partieLuge(easy, mode) {   // 'bot' réagit ~0,3 s à l'avance ; 'hasard' change de voie au hasard ; 'idle' ne bouge pas
    const s = T.mjgNew(easy); let n = 0, prochain = 0;
    while (!s.done && n++ < 60 * 400) {
      if (mode === 'bot') {
        const L = Math.ceil(s.speed * .3) + 1; let bons = [0, 1, 2, 3];
        for (let k = s.nk; k <= Math.min(s.last, s.nk + L); k++) { const R = s.rows[k]; for (const o of R.o) bons = bons.filter(c => c !== o.lane); }
        let cible = bons.includes(s.lane) ? s.lane : bons.slice().sort((p, q) => Math.abs(p - s.lane) - Math.abs(q - s.lane))[0];
        for (let k = s.nk; k <= Math.min(s.last, s.nk + Math.ceil(s.speed * .6)); k++) { const R = s.rows[k]; if (R.g >= 0 && bons.includes(R.g)) { cible = R.g; break; } }
        if (cible != null && s.t >= prochain && cible !== s.lane) { T.mjgMove(s, Math.sign(cible - s.lane)); prochain = s.t + .12; }   // une flèche = une voie, 8 appuis/s maxi
      } else if (mode === 'hasard' && s.t >= prochain) { T.mjgMove(s, Math.random() < .5 ? -1 : 1); prochain = s.t + .25; }
      T.mjgUpdate(s, dtg); s.ev.length = 0;
    }
    return s;
  }
  let b = 0, idle = 0, hasard = 0, portes = 0, ch = 0; const N = 40;
  for (let i = 0; i < N; i++) {
    const x = partieLuge(false, 'bot'); if (x.done === 'win') b++; portes += x.gates;
    if (partieLuge(false, 'idle').done === 'lose') idle++;
    if (partieLuge(false, 'hasard').done === 'win') hasard++;
  }
  let a = 0, ai = 0; for (let i = 0; i < N; i++) { const x = partieLuge(true, 'idle'); if (x.done === 'win') a++; ch += x.hits; if (partieLuge(true, 'bot').done === 'win') ai++; }
  const bon = b >= N * .5 && idle >= N * .95 && hasard <= N * .3 && ai === N && ch > 0;
  console.log(`Luge (réflexe) : adultes réactifs ${b}/${N} gagnent (${(portes / N).toFixed(1)} portes), immobiles perdent ${idle}/${N}, au hasard gagnent ${hasard}/${N} ; Alix immobile gagne ${a}/${N} (plus garanti : 6 cœurs) (${ch} chocs), réactif ${ai}/${N}`, bon ? 'OK' : 'ÉCHEC');
  if (!bon) process.exitCode = 1;
  // un obstacle sur sa voie : cœur perdu, la partie continue ; une voie libre : rien
  const s = T.mjgNew(false); for (const R of s.rows) { R.o = []; R.g = -1; R.r = -1; R.st = -1; }
  s.rows[5].o.push({ kind: 'rock', lane: 1, seed: 1, hit: false });
  for (let i = 0; i < 200; i++) T.mjgUpdate(s, dtg);
  const choc = s.lives === 2 && s.hits === 1 && !s.done;
  const s2 = T.mjgNew(false); for (const R of s2.rows) { R.o = []; R.g = -1; R.r = -1; R.st = -1; }
  s2.rows[5].o.push({ kind: 'rock', lane: 1, seed: 1, hit: false }); T.mjgLane(s2, 0);
  for (let i = 0; i < 200; i++) T.mjgUpdate(s2, dtg);
  // un tremplin : on décolle puis l'obstacle suivant est survolé
  const s3 = T.mjgNew(false); for (const R of s3.rows) { R.o = []; R.g = -1; R.r = -1; R.st = -1; }
  s3.rows[5].r = 1; s3.rows[7].o.push({ kind: 'rock', lane: 1, seed: 1, hit: false }); s3.rows[7].st = 1;
  let vole = false; for (let i = 0; i < 240; i++) { T.mjgUpdate(s3, dtg); if (s3.air) vole = true; }
  const okLuge = choc && s2.lives === 3 && vole && s3.hits === 0;   // (v3.205 : ne plus masquer la variable ok du test, sinon un échec du casse-tête 2 plantait avec « Assignment to constant variable »)
  console.log('Luge, règles (choc = −1 cœur, voie libre = rien, tremplin = survol) :', okLuge ? 'OK' : 'ÉCHEC', s.lives, s2.lives, vole, s3.hits);
  if (!okLuge) ok = false;
  // --- Casse-tête 2 : la guirlande (adultes) : interrupteurs + ampoules fragiles (court-circuit) ---
{
  const appl = (s, plan) => { for (const e of plan) { if (e.sw !== undefined) { if (s.sw[e.i] !== e.sw) T.mz2Tourne(s, e.i); } else for (let q = 0; q < e.q; q++) T.mz2Tourne(s, e.i); } };
  let bons = 0, N = 40, deja = 0, tuiles = new Set(), rev = 0, cheminMin = 99, sansCC = 0, naif = 0, naifOk = 0, avecPiege = 0, avecInter = 0, k2 = 0, k2Piege = 0, mortHaut = 0;
  for (let i = 0; i < N; i++) {
    const s = T.mz2New(false);
    if (T.mz2Solved(s) || T.mz2TrapHit(s, T.mz2Flood0(s))) deja++;
    tuiles.add(s.rot.join('') + s.m.join(',') + s.sw.join(''));
    cheminMin = Math.min(cheminMin, s.chemin.length);
    if (s.traps.length) avecPiege++; if (s.role.some(r => r === 'p')) avecInter++;
    // robot prudent : le plan (ouvre d'abord ce qui protège les ampoules) gagne sans aucun court-circuit
    const plan = T.mz2Plan(s); appl(s, plan);
    if (!s.cc && s.traps.every(t => !t.dead)) sansCC++;
    for (let k = 0; k < 600 && !s.done; k++) T.mz2Update(s, dt);
    if (s.done === 'win') bons++;
    // robot étourdi : ferme la protection puis allume tout -> court-circuit, -10 s, ampoule morte ; ensuite il finit et gagne
    const n = T.mz2New(false); const g = n.traps[0];
    if (!g) continue; naif++;
    if (!n.sw[g.p]) T.mz2Tourne(n, g.p);
    // il oriente la tuile q (sur le chemin) pour que sa 3e branche pointe vers l'interrupteur, tout en gardant le chemin correct
    const bitP = 1 << [0, 1, 2, 3].find(d => { const x = g.q % 9 + [0, 1, 0, -1][d], y = Math.floor(g.q / 9) + [-1, 0, 1, 0][d]; return y * 9 + x === g.p; });
    for (let k = 0; k < 4 && !n.cc; k++) { const okq = T.mz2Plan(n).every(e => e.i !== g.q); const cur = ((n.m[g.q] << (n.rot[g.q] & 3)) | (n.m[g.q] >> (4 - (n.rot[g.q] & 3)))) & 15; if (okq && (cur & bitP)) break; T.mz2Tourne(n, g.q); }
    // fait tourner la prise vers l'étoile en laissant l'interrupteur fermé
    const plan2 = T.mz2Plan(n).filter(e => e.i !== g.p); const avant = n.t; appl(n, plan2);
    let cc = !!n.cc;
    for (let k = 0; k < 60 * 6 && (n.cc || !n.done); k++) { T.mz2Update(n, dt); if (n.cc) cc = true; if (n.win) break; }
    if (cc && g.dead && n.t >= avant + 4.9) naifOk++;
    // après la panne, le plan fini la partie
    appl(n, T.mz2Plan(n)); for (let k = 0; k < 600 && !n.done; k++) T.mz2Update(n, dt);
    if (n.done === 'win') mortHaut++;
    // joueur immobile : temps écoulé -> la solution se joue (sans court-circuit) puis perdu
    const z = T.mz2New(false); let r = false, cz = false; for (let k = 0; k < 60 * 200 && !z.done; k++) { T.mz2Update(z, dt); if (z.rev) r = true; if (z.rev && z.cc) cz = true; }
    if (z.done === 'temps' && r && !cz && T.mz2Solved(z)) rev++;
  }
  // niveau 2 : 2 ampoules et 3 interrupteurs du chemin quand c'est possible
  for (let i = 0; i < 20; i++) { T.MJ.k = 1.5; const s = T.mz2New(false); T.MJ.k = 1; if (s.traps.length >= 2) k2Piege++; k2++; }
  const bon = bons === N && deja === 0 && tuiles.size === N && rev === N && sansCC === N && naif > 30 && naifOk === naif && mortHaut === naif && avecPiege >= N * .9 && k2Piege >= 15;
  console.log(`Casse-tête 2 (guirlande) : ${bons}/${N} gagnés par le plan prudent (${sansCC} sans court-circuit), ${deja} déjà résolus/en panne au départ, ${tuiles.size} départs différents, ${avecPiege} avec ampoule, ${avecInter} avec interrupteur du chemin, solution montrée jusqu'au bout ${rev}/${N}, robot étourdi : court-circuit + ampoule morte + −5 s ${naifOk}/${naif}, puis victoire ${mortHaut}/${naif}, niveau 2 à 2 ampoules ${k2Piege}/${k2}, chemin ≥ ${cheminMin} tuiles`, bon ? 'OK' : 'ÉCHEC');
  if (!bon) ok = false;
}
if (!ok) process.exitCode = 1;
}

/* v3.119 : duel de la bombe (pong). Un robot qui suit la bombe gagne contre un joueur immobile ; deux robots précis finissent toujours
   (la mèche dure 45 à 60 s au plus) ; la bombe n'accélère pas quand Alix joue ; Alix (grande barre) bat un adulte brouillon. */
{
  const W = 1280, H = 720, N = 60;
  const duel = (a, b, botA, botB, maxS = 120) => {
    const s = T.mjdNew(a, b, W, H); let n = 0; const off = [0, 0]; let hv = -1, vmax = 0;
    const suit = (i, err) => { const bl = s.ball; if (s.state === 'ball') s.ty[i] = bl.y + off[i] * err * (err < 1 ? H : s.len[i]); };
    while (!s.done && n++ < 60 * maxS) {
      if (s.hits !== hv) { hv = s.hits; off[0] = Math.random() - .5; off[1] = Math.random() - .5; }   // imprécision du doigt tirée une fois par échange
      if (botA) suit(0, botA === true ? 1 : botA); if (botB) suit(1, botB === true ? 1 : botB);
      T.mjdUpdate(s, 1 / 60); s.ev.length = 0; vmax = Math.max(vmax, s.ball.sp);
    }
    s.tmax = n / 60; s.vmax2 = vmax; return s;
  };
  let gagneBot = 0, perdIdle = 0, finis = 0, alixGagne = 0, fuseOk = 0, alixConst = 0, adulteAcc = 0, tempsOk = 0;
  for (let i = 0; i < N; i++) {
    const s1 = duel(0, 1, true, false); if (s1.done && s1.winner === 0 && s1.loser === 1) gagneBot++;     // robot (gauche) contre joueur immobile
    const s2 = duel(0, 1, false, true); if (s2.done && s2.winner === 1) perdIdle++;
    const s3 = duel(0, 1, .2, .2); if (s3.done) finis++;                                              // deux robots précis : la partie doit se terminer
    if (s3.done && s3.why === 'temps' && s3.tf >= 45 && s3.tf <= 60.01) tempsOk++; else if (s3.done && s3.why === 'rate') tempsOk++;
    if (s3.fuse >= 45 && s3.fuse <= 60) fuseOk++;
    if (s3.vmax2 > s3.v0 * 1.5) adulteAcc++;                                                           // la bombe accélère chez les adultes
    const s4 = duel(4, 0, true, 1.6); if (s4.done && s4.winner === 4) alixGagne++;                      // Alix (indice 4) bien placé contre un adulte brouillon
    const s5 = duel(4, 0, true, true); if (s5.vmax2 <= s5.v0 * 1.001) alixConst++;                       // avec Alix, la bombe n'accélère jamais
  }
  const bon = gagneBot >= N * .95 && perdIdle >= N * .95 && finis === N && alixGagne >= N * .5 && fuseOk === N && tempsOk === N && alixConst === N && adulteAcc >= N * .9;
  console.log(`Duel de la bombe : robot contre immobile ${gagneBot}/${N} et ${perdIdle}/${N}, deux robots précis terminent ${finis}/${N} (mèche 45-60 s ${fuseOk}/${N}), bombe qui accélère ${adulteAcc}/${N}, constante avec Alix ${alixConst}/${N}, Alix contre adulte brouillon ${alixGagne}/${N}`, bon ? 'OK' : 'ÉCHEC');
  if (!bon) process.exitCode = 1;
}

// --- v3.156 : la petite église d'Alix (blocs, recommencer sans limite) ---
{
  const T2 = charger(null, 'mjeNew,mjeUpdate,mjeDrop');
  let ok = true, casse = 0;
  for (let g = 0; g < 30; g++) {
    const s = T2.mjeNew(true); let n = 0;
    while (!s.fin && n++ < 5000) {
      if (s.mv) { if (Math.random() < .3) { s.mv.off = 1.2; casse++ } else s.mv.off = 0; T2.mjeDrop(s) }
      T2.mjeUpdate(s, 1 / 30); s.ev.length = 0;
    }
    if (!s.fin || s.n !== s.N) ok = false;
    for (let i = 0; i < 400; i++) T2.mjeUpdate(s, 1 / 30);
    if (s.done !== 'win') ok = false;
  }
  const s = T2.mjeNew(true); for (let i = 0; i < 200; i++) T2.mjeUpdate(s, 1 / 30);
  if (s.done) ok = false;
  console.log(`Église d'Alix : 30 parties finies (${casse} blocs cassés puis refaits), immobile ne perd jamais`, ok ? 'OK' : 'ÉCHEC');
  if (!ok) process.exitCode = 1;
}

// --- v3.160 : Notre-Dame (adultes) : 3 cœurs, 1 min 30, écroulement total ---
{
  const T3 = charger(null, 'mjnNew,mjnUpdate,mjnDrop,mjnBlocs');
  let ok = true;
  const jouer = (mode) => {   // mode : 'precis' (pose dans la zone), 'idle', 'hasard' (pose n'importe quand)
    const s = T3.mjnNew(false); let n = 0, w = 0;
    while (!s.done && n++ < 30 * 130) {
      if (s.mv && !s.col && !s.fin) {
        if (mode === 'precis' && Math.abs(s.mv.off) < s.mv.tol * .6) T3.mjnDrop(s);
        if (mode === 'hasard' && Math.random() < .1) T3.mjnDrop(s);
      }
      T3.mjnUpdate(s, 1 / 30); s.ev.length = 0;
    }
    return s;
  };
  let win = 0, idleLose = 0, rdLose = 0, tFin = 0;
  for (let g = 0; g < 25; g++) {
    const a = jouer('precis'); if (a.done === 'win') win++; tFin = Math.max(tFin, a.t);
    const b = jouer('idle'); if (b.done === 'lose' && b.col && b.col.why === 'temps' && b.t >= 90) idleLose++;
    const c = jouer('hasard'); if (c.done === 'lose' && c.lives <= 0) rdLose++;
  }
  if (win < 25 || idleLose < 25 || rdLose < 20) ok = false;
  const n0 = T3.mjnBlocs(0).length, n3 = T3.mjnBlocs(3).length;
  if (n0 < 38 || n0 > 42 || n3 < n0 + 8) ok = false;
  // 3 ratés : tout est en ruine (plus aucun bloc posé), 2 ratés : l'édifice tient
  const s = T3.mjnNew(false); for (let i = 0; i < 12; i++) { s.mv.off = 0; T3.mjnDrop(s) }
  s.mv.off = 1.6; T3.mjnDrop(s); s.mv.off = 1.6; T3.mjnDrop(s);
  if (s.col || s.lives !== 1 || s.placed.length !== 12) ok = false;
  s.mv.off = 1.6; T3.mjnDrop(s);
  for (let i = 0; i < 30 * 10; i++) T3.mjnUpdate(s, 1 / 30);
  if (!s.col || s.placed.length !== 0 || s.done !== 'lose') ok = false;
  console.log(`Notre-Dame : précis gagne ${win}/25 (fini en ≤ ${tFin.toFixed(0)} s), immobile écroulé au temps ${idleLose}/25, hasard perd par 3 erreurs ${rdLose}/25, ${n0} blocs (cycle 2 : ${n3}), 3 ratés = ruine`, ok ? 'OK' : 'ÉCHEC');
  
// --- Casse-tête 1 : l'embouteillage de traîneaux (adultes) : toujours résoluble, un joueur immobile perd au temps ---
{
  let bons = 0, N = 40, imm = 0, coupsMax = 0;
  for (let i = 0; i < N; i++) {
    const s = T.mz1New(false), sol = T.mz1Solve(s);
    if (!sol) continue;
    let legal = true;
    for (const [v, q] of sol) if (!T.mz1Deplace(s, v, q)) legal = false;
    for (let k = 0; k < 600 && !s.done; k++) T.mz1Update(s, dt);
    if (legal && s.done === 'win') bons++;
    coupsMax = Math.max(coupsMax, sol.length);
    const z = T.mz1New(false); let rev = false; for (let k = 0; k < 60 * 200 && !z.done; k++) { T.mz1Update(z, dt); if (z.rev) rev = true; }
    if (z.done === 'temps' && rev && z.veh[0].p > 10 && z.rev.k === z.rev.n) imm++;   // v3.196 : la solution est montrée jusqu'à la sortie du rouge
  }
  let niv = []; for (const kk of [1, 1.5, 2]) { T.MJ.k = kk; let m = 0; for (let i = 0; i < 30; i++) m = Math.max(m, T.mz1Solve(T.mz1New(false)).length); niv.push(m); } T.MJ.k = 1;
  const bon = bons === N && imm === N && coupsMax >= 5 && niv[0] <= 5 && niv[2] >= 8;
  console.log(`Casse-tête 1 (traîneaux) : ${bons}/${N} résolus par le solveur, jusqu'à ${coupsMax} coups ; immobile perd au temps après avoir vu la solution ${imm}/${N}, coups max par niveau ${niv.join('/')}`, bon ? 'OK' : 'ÉCHEC');
  if (!bon) ok = false;
  // v3.234 : Alix a ses versions faciles des casse-têtes 1, 2, 4 et 7 ; seule la machine (casse3) reste réservée aux adultes
  const alixI = T.PLAYERS ? 4 : 4; let vu3 = false; const vus = new Set(); for (let i = 0; i < 400; i++) { const id = T.mjChoisir(alixI).id; if (id === 'casse3') vu3 = true; if (/^casse/.test(id)) vus.add(id); }
  console.log('Machine à engrenages jamais tirée pour Alix :', vu3 ? 'ÉCHEC' : 'OK', '; casse-têtes vus par Alix :', [...vus].sort().join(','));
  if (vu3 || vus.size < 3) ok = false;
}
{ // v3.202 : casse-tête 3 « La machine du Père Noël » (engrenages)
  const dt = 1 / 60; let bons = 0, sens = 0, rate = 0, tmax = 0; const N = 300;
  for (let i = 0; i < N; i++) {
    const s = T.mz3New(false); T.mz3Applique(s);
    const C = s.comps.find(c => c.hasM);
    if (!C || !C.hasV || C.jam) { rate++; continue; }
    if (Math.sign(C.c[C.gs.indexOf(s.V)]) === s.tgt) sens++;
    let t = 0; while (t < 40 && s.prog < s.open) { T.mz3Phys(s, dt); t += dt; }
    if (s.prog >= s.open) { bons++; tmax = Math.max(tmax, t); }
  }
  // dents : profondeur d'interpénétration sur un tour d'engrènement complet
  const poly = g => { const P = T.mz3Prof(g.z).pts, c = Math.cos(g.th), si = Math.sin(g.th); return P.map(([x, y]) => [g.x + x * c - y * si, g.y + x * si + y * c]); };
  const inside = (pt, pl) => { let c = false; for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) { const [xi, yi] = pl[i], [xj, yj] = pl[j]; if (((yi > pt[1]) !== (yj > pt[1])) && (pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi)) c = !c; } return c; };
  const dseg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
  const prof = (pa, pb) => { let m = 0; for (const p of pa) if (inside(p, pb)) { let d = 1e9; for (let i = 0; i < pb.length; i++) d = Math.min(d, dseg(p, pb[i], pb[(i + 1) % pb.length])); m = Math.max(m, d); } return m; };
  let pen = 0, tousEngrenent = true;
  for (const [za, zb, dx, dy] of [[12, 12, 86.2, 0], [12, 14, 43.1, 84], [10, 14, 86.2, 0], [8, 16, 86.2, 0], [8, 18, 43.1, 84], [10, 16, 43.1, 84], [12, 12, 23, 83.5], [14, 38, 186.5, 0]]) {
    const A = T.mz3Gear(1, za), B = T.mz3Gear(2, zb); A.x = 0; A.y = 0; B.x = dx; B.y = dy; A.th = Math.random() * 6; B.th = T.mz3Phase(A, B);
    if (T.mz3Rel(0, 0, za, dx, dy, zb) !== 1) tousEngrenent = false;
    for (let i = 0; i < 90; i++) { pen = Math.max(pen, prof(poly(A), poly(B)), prof(poly(B), poly(A))); const dq = 2 * Math.PI / za / 45; A.th += dq; B.th -= dq * za / zb; }
  }
  // triangle 12-12-14 = chemin fermé impair : coince
  const tr = T.mz3New(false); const idx = (x, y) => T.MZ3_PEGS.findIndex(p => Math.abs(p.x - x) < 1 && Math.abs(p.y - y) < 1);
  const g3 = [[326.1, 211, 12], [412.3, 211, 12], [369.2, 295, 14]].map(([x, y, z]) => { const g = T.mz3Gear(90 + z + x, z); tr.gears.push(g); T.mz3Place(tr, g, idx(x, y)); return g; });
  const coince = tr.comps.some(c => c.jam);
  // pénalité : roue qui coince est éjectée, −5 s
  const pj = T.mz3New(false); T.mz3Applique(pj, 3); const gj = pj.sol[2].g; const t0 = pj.t; T.mz3Coince(pj, gj, pj.comps.find(c => c.hasM));
  // (le coincement artificiel : on fausse la composante pour le test)
  pj.comps.find(c => c.hasM).jam = true; for (let k = 0; k < 150; k++) T.mz3Update(pj, dt);
  const ejecte = gj.peg < 0 && pj.t >= t0 + T.MZ3.PEN - 0.2;
  // moteur : accélère puis sature ; ajouter une roue ralentit
  const sm = T.mz3New(false); T.mz3Applique(sm, 3); let w0 = 0; for (let k = 0; k < 240; k++) { T.mz3Phys(sm, dt); } w0 = sm.comps.find(c => c.hasM).qd;
  const sat = w0 > 1 && w0 < T.MZ3.W0 + .01; T.mz3Place(sm, sm.sol[3].g, sm.sol[3].peg); const w1 = sm.comps.find(c => c.hasM).qd;
  const g4 = sm.sol[3].g; const rap = sm.comps.find(c => c.hasM); const okRatio = Math.abs(Math.abs(g4.w) - Math.abs(rap.qd) * 12 / g4.z) < 1e-6;
  // temps écoulé : surchauffe, solution rejouée pièce par pièce, perdu
  const im = T.mz3New(false); let rev = false; for (let k = 0; k < 60 * 200 && !im.done; k++) { T.mz3Update(im, dt); if (im.rev) rev = true; }
  const solOk = im.done === 'temps' && rev;
  const bon = bons === N && sens === N && rate === 0 && pen < 0.9 && tousEngrenent && coince && ejecte && sat && w1 < w0 && okRatio && solOk;
  console.log(`Casse-tête 3 (engrenages) : ${bons}/${N} parties résolues (ouverture en ${tmax.toFixed(1)} s max), bon sens ${sens}/${N}, interpénétration des dents ${pen.toFixed(2)} px, triangle coince ${coince}, roue éjectée −5 s ${ejecte}, moteur ${w0.toFixed(2)} rad/s (sature ${sat}), roue ajoutée ralentit ${w1 < w0}, rapport ${okRatio}, solution rejouée ${solOk}`);
  if (!bon) ok = false;
}

// --- Casse-tête 7 : les tuyaux du Père Noël (adultes) : relier la source (bas) à la sortie (haut) avant que l'eau recouvre tout ---
{
  const N = 60; let gen = 0, vide = 0, bot = 0, nBot = 0, nope = 0, idle = 0, nIdle = 0, rocks = 0, diff = new Set(), lenMin = 99, kinds = new Set();
  const Wd = 1600, Hd = 720, G = T.mz7Geo(Wd, Hd);
  const cellXY = i => [(G.ox + (i % 6 + .5) * G.cs) / Wd, (G.oy + (Math.floor(i / 6) + .5) * G.cs) / Hd];
  for (let n = 0; n < N; n++) {
    T.MJ.k = [1, 1.25, 1.5][n % 3]; const s = T.mz7New(false); gen++;
    if (!s) continue;
    if (!s.reach.ok) vide++;
    diff.add(s.sol.map(e => e.i + ':' + e.t + e.r).join(',') + s.rock.join(''));
    lenMin = Math.min(lenMin, s.sol.length);
    for (const e of s.sol) kinds.add(e.t);
    if (!s.rock.some(Boolean) && s.cell.every(c => !c) && s.sol.every(e => !e.fix)) rocks++;   // v3.223 : aucun rocher, aucune pièce posée au départ
    if (n % 2 === 0) {   // robot : pose les pièces du chemin du bas vers le haut, 0,7 s entre deux gestes
      nBot++; let fail = false;
      for (const e of s.sol) {
        if (e.fix) continue;
        let k = s.hand.findIndex(h => T.mz7Covers(h, e.need) >= 0); if (k < 0) { fail = true; break; }
        const want = T.mz7Covers(s.hand[k], e.need);
        const hxy = kk => [(G.hx + G.ht / 2) / Wd, (G.hy + kk * G.hg + G.ht / 2) / Hd];
        s.W = Wd; s.H = Hd;
        T.mz7Tap(s, ...hxy(k), Wd, Hd); T.mz7Up(s);   // simple toucher = choisit la pièce
        { const RB = T.mz7Rb(Wd, Hd); for (let q = 0; q < 4 && s.hand[k].r !== want; q++) T.mz7Tap(s, RB.x / Wd, RB.y / Hd, Wd, Hd); }   // gros bouton = tourne de 90°
        const [cx, cy] = cellXY(e.i), ft = hxy(k);
        T.mz7Tap(s, ft[0], ft[1], Wd, Hd);                                           // attrape la pièce
        T.mz7Drag(s, (cx * Wd) / Wd, (cy * Hd + 56 * G.u) / Hd, Wd, Hd);              // la glisse sur la case (le fantôme est 56u au-dessus du doigt)
        T.mz7Up(s);                                                                   // la lâche
        for (let q = 0; q < 42; q++) { T.mz7Update(s, 1 / 60); s.ev.length = 0; }
        if (s.done) break;
      }
      for (let pass = 0; pass < 12 && !s.done && !fail; pass++) {   // v3.232 : la pression dépend des fuites : le robot bouche chaque sortie ouverte avec un bouchon
        if (!s.leaks.length) break;
        const lk = s.leaks[0], ci = lk.i % 6, ri = Math.floor(lk.i / 6), dx = [0, 1, 0, -1][lk.d], dy = [-1, 0, 1, 0][lk.d], ni = (ri + dy) * 6 + ci + dx;
        let k = s.hand.findIndex(h => h && h.t === 4);
        if (k < 0 || ni < 0 || ni >= s.N || s.cell[ni]) { s.leaks.shift(); continue; }
        const want = T.mz7Covers(s.hand[k], 1 << ((lk.d + 2) % 4)); if (want < 0) { s.leaks.shift(); continue; }
        const hxy = kk => [(G.hx + G.ht / 2) / Wd, (G.hy + kk * G.hg + G.ht / 2) / Hd];
        s.W = Wd; s.H = Hd;
        T.mz7Tap(s, ...hxy(k), Wd, Hd); T.mz7Up(s);
        { const RB = T.mz7Rb(Wd, Hd); for (let q = 0; q < 4 && s.hand[k].r !== want; q++) T.mz7Tap(s, RB.x / Wd, RB.y / Hd, Wd, Hd); }
        const [cx, cy] = cellXY(ni), ft = hxy(k);
        T.mz7Tap(s, ft[0], ft[1], Wd, Hd); T.mz7Drag(s, cx, (cy * Hd + 56 * G.u) / Hd, Wd, Hd); T.mz7Up(s);
        for (let q = 0; q < 42; q++) { T.mz7Update(s, 1 / 60); s.ev.length = 0; }
      }
      for (let q = 0; q < 60 * 40 && !s.done; q++) { T.mz7Update(s, 1 / 60); s.ev.length = 0; }
      if (!fail && s.done === 'win') bot++; else if (process.env.DBG7) console.log('ÉCHEC robot', fail, s.done, 'leaks', s.leaks.length, 'pr', s.pr.toFixed(2), 'mill', s.mill.toFixed(2), 'niv', T.mz7Niv ? 0 : 0, 'caps', s.hand.filter(h => h && h.t === 4).length, 'deck caps', s.deck.filter(h => h.t === 4).length);
    } else if (n % 6 === 1) {   // une case sur un rocher refusée
      const av = s.placed; for (let i = 0; i < s.N; i++) s.rock[i] = false; T.mz7Case(s, s.st); if (s.placed === av + 1) nope++;   // poser dans la case de départ marche
    }
    if (n % 6 === 3) {   // immobile : l'eau monte, la solution est posée, puis PERDU
      nIdle++; let alerte = false, sol = false, fin = false;
      for (let q = 0; q < 60 * 220 && !s.done; q++) { T.mz7Update(s, 1 / 30); for (const e of s.ev) { if (e.k === 'alerte') alerte = true; if (e.k === 'fin') fin = true; } s.ev.length = 0; if (s.rev && s.rev.k > 0) sol = true; }
      if (s.done === 'temps' && alerte && sol && fin) idle++;
    }
  }
  const bon = gen === N && vide === N && bot === nBot && nope >= 8 && idle === nIdle && diff.size === N && rocks === N && lenMin >= 8 && kinds.size === 4;
  console.log(`Casse-tête 7 (tuyaux) : ${gen}/${N} parties, départ jamais résolu ${vide}/${N}, robot gagne ${bot}/${nBot}, case de départ libre ${nope}, immobile → alerte + solution + perdu ${idle}/${nIdle}, ${diff.size} parties différentes, chemin ≥ ${lenMin} cases, 4 sortes de pièces ${kinds.size}/4 -> ${bon ? 'OK' : 'ÉCHEC'}`);
  if (!bon) ok = false;
  // v3.218 : une pièce posée et sèche se déplace au doigt ; les bouchons existent
  {
    const s = T.mz7New(false), Wd = 405, Hd = 900, G = T.mz7Geo(Wd, Hd);
    s.W = Wd; s.H = Hd;
    const libre = [...Array(s.N).keys()].filter(i => !s.cell[i] && !s.rock[i] && i < s.C * 4);
    const a = libre[0], b = libre[1];
    s.cell[a] = { t: 0, r: 0, fix: false };
    const ctr = i => [(G.ox + (i % s.C + .5) * G.cs), (G.oy + (((i / s.C) | 0) + .5) * G.cs)];
    let [x, y] = ctr(a); T.mz7Tap(s, x / Wd, y / Hd, Wd, Hd);
    const [x2, y2] = ctr(b); T.mz7Drag(s, x2 / Wd, (y2 + 56 * G.u) / Hd, Wd, Hd); T.mz7Up(s);
    const moved = !s.cell[a] && !!s.cell[b];
    [x, y] = ctr(b); T.mz7Tap(s, x / Wd, y / Hd, Wd, Hd); T.mz7Up(s);
    const aucune = s.cell[b].r === 0;   // v3.227 : toucher le plateau ne tourne plus rien
    { const RB = T.mz7Rb(Wd, Hd); T.mz7Tap(s, x / Wd, y / Hd, Wd, Hd, 1); T.mz7Tap(s, RB.x / Wd, RB.y / Hd, Wd, Hd, 2); T.mz7Drag(s, .5, .5, Wd, Hd, 2); T.mz7Up(s, 2); T.mz7Up(s, 1); }   // main gauche sur le bouton, main droite tient la pièce
    const rot = aucune && s.cell[b].r === 1;
    { const RB = T.mz7Rb(Wd, Hd), r0 = s.cell[b].r; s.last = b; T.mz7Tap(s, RB.x / Wd, RB.y / Hd, Wd, Hd); if (s.cell[b].r !== ((r0 + 1) & 3)) ok = false, console.log('bouton : dernière pièce posée non tournée'); s.wet[b] = { e: 0, p: 1 }; const r1 = s.cell[b].r; T.mz7Tap(s, RB.x / Wd, RB.y / Hd, Wd, Hd); if (s.cell[b].r !== r1) ok = false, console.log('bouton : pièce mouillée tournée'); delete s.wet[b]; s.last = -1; }
    { const h0 = s.hand[0].r, RB = T.mz7Rb(Wd, Hd); s.sel = 0; T.mz7Tap(s, RB.x / Wd, RB.y / Hd, Wd, Hd); if (s.hand[0].r !== ((h0 + 1) & 3)) ok = false, console.log('bouton : pièce de la main non tournée'); }
    s.wet[b] = { e: 0, p: 1 }; [x, y] = ctr(b); T.mz7Tap(s, x / Wd, y / Hd, Wd, Hd); const mouille = !s.dg;
    let caps = 0; for (let k = 0; k < 30; k++) { const q = T.mz7New(false); if (q.hand.concat(q.deck).some(h => h.t === 4)) caps++; }
    // v3.225 : sous l'eau, seule la dernière pièce de la série se retire ; l'eau monte dès le départ
    const q = T.mz7New(false); q.W = Wd; q.H = Hd; const st = q.st, up = st - q.C;
    q.cell[st] = { t: 0, r: 0, fix: false }; q.cell[up] = { t: 0, r: 0, fix: false };
    q.wet[st] = { e: 2, p: 1 }; q.wet[up] = { e: 2, p: 1 }; q.fl = q.R; q.rm = true;
    const refus = !T.mz7Case(q, st) && !!q.cell[st], retire = T.mz7Case(q, up) && !q.cell[up] && !q.wet[up];
    const s2 = T.mz7New(false); for (let k = 0; k < 60 * 5; k++) T.mz7Update(s2, 1 / 60);
    const monte = s2.fl > .15 && s2.fl < .5;
    const okm = moved && rot && mouille && caps >= 28 && refus && retire && monte;
    if (!(refus && retire && monte)) console.log('  sous l\'eau : refus du non-dernier', refus, 'retrait du dernier', retire, 'niveau à 5 s', s2.fl);
    console.log(`Casse-tête 7 : déplacer ${moved}, tourner ${rot}, mouillée verrouillée ${mouille}, bouchons ${caps}/30 -> ${okm ? 'OK' : 'ÉCHEC'}`);
    if (!okm) ok = false;
  }
}

// --- Casse-tête 4 : le laser (adultes) : miroirs à tourner, cristaux à allumer, rayon à envoyer dans le coffre ---
{
  T.MJ.k = 1; const N = 40; let bons = 0, deja = 0, diff = new Set(), tapsMin = 99, cry = 0, rev = 0, idle = 0;
  for (let i = 0; i < N; i++) {
    const s = T.mz4New(false); diff.add(s.rot.join('') + s.k.join(''));
    if (T.mz4Solved(s)) deja++; tapsMin = Math.min(tapsMin, s.minTaps); if (s.ncry === 4) cry++;
    // robot qui suit le plan : chaque miroir touché UNE fois, victoire
    for (const e of T.mz4Plan(s)) T.mz4Tourne(s, e.i);
    for (let k = 0; k < 400 && !s.done; k++) T.mz4Update(s, dt);
    if (s.done === 'win') bons++;
  }
  // joueur immobile : temps écoulé (90 s), alerte, explosion, solution montrée jusqu'au bout, puis perdu
  for (let i = 0; i < 6; i++) {
    const s = T.mz4New(false); let alerte = false, solution = false, fin = false;
    for (let k = 0; k < 60 * 200 && !s.done; k++) { T.mz4Update(s, dt); if (s.al > 0) alerte = true; if (s.rev) solution = true; if (s.ev.some(e => e.k === 'fin')) fin = true; s.ev.length = 0; }
    if (s.done === 'temps' && alerte && solution && fin) idle++;
  }
  // niveau 2 (cycle 2) : plus de cristaux et de coups minimum
  T.MJ.k = 1.5; let n2 = 0, m2 = 99; for (let i = 0; i < 15; i++) { const s = T.mz4New(false); if (s.ncry === 5) n2++; m2 = Math.min(m2, s.minTaps) } T.MJ.k = 1;
  // règles du rayon (cases fabriquées à la main)
  const faux = () => ({ k: new Array(40).fill(0), rot: new Array(40).fill(0), N: 40 });
  const a = faux(); a.k[2 * 8 + 1] = 2; a.rot[2 * 8 + 1] = 0;                    // « / » : le rayon qui va vers l'est repart vers le nord
  const ta = T.mz4Trace(a, i => a.rot[i] & 1); const ptsA = ta.pts[ta.pts.length - 1];
  const b = faux(); b.k[2 * 8 + 1] = 2; b.rot[2 * 8 + 1] = 1;                    // « \ » : vers le sud
  const tb = T.mz4Trace(b, i => b.rot[i] & 1); const ptsB = tb.pts[tb.pts.length - 1];
  const c = faux(); c.k[2 * 8 + 3] = 1;                                           // un mur arrête le rayon
  const tc = T.mz4Trace(c, i => 0);
  const d = faux(); d.k[2 * 8 + 3] = 3;                                           // un cristal s'allume mais ne dévie rien
  const td = T.mz4Trace(d, i => 0); d.tr = td;
  const regles = ta.end === 'out' && ptsA.y < .1 && Math.abs(ptsA.x - 1.5) < 1e-6 && tb.end === 'out' && ptsB.y > 4.9 && tc.end === 'wall' && !T.mz4Solved(Object.assign(faux(), { k: c.k })) && td.end === 'ok' && td.lit[2 * 8 + 3] && T.mz4Solved(d) && T.mz4Solved(faux());
  const bon = bons === N && deja === 0 && diff.size === N && tapsMin >= 6 && cry === N && idle === 6 && n2 === 15 && m2 >= 8 && regles;
  console.log(`Casse-tête 4 (laser) : ${bons}/${N} parties gagnées par le plan, ${deja} déjà résolues, ${diff.size} départs différents, coups minimum ≥ ${tapsMin}, 4 cristaux ${cry}/${N}, immobile : alerte + solution + perdu ${idle}/6, niveau 2 : 5 cristaux ${n2}/15 (≥ ${m2} coups), règles du rayon ${regles}`, bon ? 'OK' : 'ÉCHEC');
  if (!bon) ok = false;
}
{ // v3.234 : versions d'ALIX des casse-têtes 1, 2, 4 et 7 (faciles, sans chrono, sans pièges)
  const N = 40, bad = [];
  const d1 = new Set(); let max1 = 0;
  for (let i = 0; i < N; i++) { const s = T.mz1New(true), sol = T.mz1Solve(s); d1.add(s.veh.map(v => v.p).join()); if (!sol || sol.length < 2 || sol.length > 3) bad.push('c1 ' + (sol && sol.length)); else max1 = Math.max(max1, sol.length); if (!s.notimer || s.D < 9999) bad.push('c1 chrono'); }
  let max2 = 0; const d2 = new Set();
  for (let i = 0; i < N; i++) { const s = T.mz2New(true); d2.add(s.rot.join('')); if (!s.notimer || s.traps.length || s.isSw.some(Boolean)) bad.push('c2 pièges'); if (T.mz2Solved(s)) bad.push('c2 déjà résolu'); const pl = T.mz2Plan(s); for (const e of pl) for (let q = 0; q < e.q; q++) T.mz2Tourne(s, e.i); if (!T.mz2Solved(s)) bad.push('c2 plan'); max2 = Math.max(max2, s.chemin.length); }
  let max4 = 0; const d4 = new Set();
  for (let i = 0; i < N; i++) { const s = T.mz4New(true); d4.add(s.rot.join('')); if (s.ncry || !s.notimer || s.D < 9999) bad.push('c4 cristaux/chrono'); if (T.mz4Solved(s)) bad.push('c4 déjà résolu'); const pl = T.mz4Plan(s); if (pl.length < 2 || pl.length > 4) bad.push('c4 coups ' + pl.length); max4 = Math.max(max4, pl.length); for (const e of pl) T.mz4Tourne(s, e.i); if (!T.mz4Solved(s)) bad.push('c4 plan'); }
  let max7 = 0, gagne7 = 0;
  for (let i = 0; i < 12; i++) {
    const s = T.mz7New(true); if (!s.notimer || s.D < 9999) bad.push('c7 chrono');
    for (let q = 0; q < 600; q++) { T.mz7Update(s, 1 / 60); s.ev.length = 0; }
    if (Object.keys(s.wet).length || s.done || s.fl > 0.01) bad.push('c7 eau avant la fin du chemin');
    const need = s.sol.filter(e => !e.fix).length; max7 = Math.max(max7, need); if (need > 11) bad.push('c7 trop long ' + need);
    if (s.hand.concat(s.deck).length < need) bad.push('c7 pas assez de pièces');
    for (const e of s.sol) s.cell[e.i] = { t: e.t, r: e.r, fix: false };
    s.reach = T.mz7Reach(s);
    for (let q = 0; q < 60 * 60 && !s.done; q++) { T.mz7Update(s, 1 / 60); s.ev.length = 0; }
    if (s.done === 'win') gagne7++; else bad.push('c7 non gagné ' + s.done);
  }
  const bon = !bad.length && d1.size > 10 && d2.size > 30 && d4.size > 30;
  console.log(`Versions d'Alix : traîneaux 2-3 coups (max ${max1}), guirlande câble ≤ ${max2} tuiles, laser ≤ ${max4} miroirs, tuyaux ${gagne7}/12 gagnés (≤ ${max7} pièces), départs différents ${d1.size}/${d2.size}/${d4.size}`, bon ? 'OK' : 'ÉCHEC ' + bad.slice(0, 6).join(' | '));
  if (!bon) ok = false;
}
if (!ok) process.exitCode = 1;
}
