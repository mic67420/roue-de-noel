// Teste les règles des mini-jeux sans écran : un joueur qui esquive doit gagner, un joueur immobile doit perdre.
const { charger } = require('./_faux-navigateur.js');
const T = charger(null, 'mjdNew,mjdUpdate,mjcNew,mjcUpdate,mjtNew,mjtUpdate,mjtHop,mjpNew,mjpUpdate,mjpLane,mjgNew,mjgUpdate,mjgLane,mjgMove,mjkNew,mjkUpdate,mjkTir,mjkPos,mjeNew,mjeUpdate,mjeDrop,mz6New,mz6Update,mz6Step,mz6Plan,mz6Gen,mz6Sols,mz6Sim,mz6Move1,mz6Eval,mz6Ach,mz6Concret,mz6Pts,mz6Route,mz6Sync,mz6SetPul,mz6Done,mz6Cap,mz6Tap,mz6Drag,mz6Up,mz6Mt,mz6Clear,mz6Move,mz6Fits,MZ6,mz3PhaseErr,mz4New,mz4Update,mz4Tourne,mz4Plan,mz4Solved,mz4Gen,mz4Trace,mz2New,mz2Update,mz2Tourne,mz2Plan,mz2Solved,mz2Gen,mz2Check,mz2TrapHit,mz2Flood0,mz1New,mz1Update,mz1Solve,mz1Deplace,mjChoisir,MZ3,MZ3_PEGS,mz3Gen,mz3New,mz3Update,mz3Place,mz3Test,mz3Rel,mz3Prof,mz3Phase,mz3Gear,mz3Applique,mz3Phys,mz3Coince,mz3Topo,MJ');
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
  // jamais pour Alix
  const alixI = T.PLAYERS ? 4 : 4; let vu = false; for (let i = 0; i < 40; i++) if (/^casse/.test(T.mjChoisir(alixI).id)) vu = true;
  console.log('Casse-têtes jamais tirés pour Alix :', vu ? 'ÉCHEC' : 'OK'); if (vu) ok = false;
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
// --- Casse-tête 6 : « Le poids du cadeau » (adultes) : le joueur monte lui-même poulies + corde, puis charge le plateau ---
{
  const N = 120, KS = [1, 1.3, 1.7]; let gen = 0, arm0 = 0, rec = 0, bots = 0, verrou = 0, crash = 0, idle = 0, rout = 0, gest = 0, evOk = 0, nIdle = 0, nBots = 0, nCr = 0;
  const run = (s, sec) => { for (let k = 0; k < 60 * sec && !s.win && !s.crash; k++) { T.mz6Update(s, dt); s.ev.length = 0; } };
  const setup = (s, path) => { const C = T.mz6Concret(path); for (const id of C.pul) T.mz6SetPul(s, id, true); for (const id of C.rope) { s.rope.push(id); } T.mz6Sync(s); return C };
  // 1. règles du montage (nombre de brins)
  const hk = (...a) => [0, 1, 2, 3, 4, 5].map(i => a.includes(i)), E = (r, h, pc, pw) => T.mz6Eval(r, hk(...h), pc, pw);
  const e1 = E(['C', 'h2', 'W'], [2], 0, 0), e2 = E(['h0', 'Cp', 'h3', 'W'], [3], 1, 0), e3 = E(['C', 'W'], [], 0, 0), e4 = E(['C', 'h2', 'W'], [], 0, 0),
    e5 = E(['C', 'h1', 'Cp', 'h4', 'W'], [1, 4], 1, 0), e6 = E(['h0', 'Wp', 'h3', 'C'], [3], 0, 1), e7 = E(['h0', 'h1', 'h2'], [1], 0, 0), e8 = E(['C', 'h1', 'Cp', 'W'], [1], 1, 0);
  const reglesOk = e1.ok && e1.nc === 1 && e1.nw === 1 && e2.ok && e2.nc === 2 && e2.nw === 1 && !e3.ok && !e4.ok && e5.ok && e5.nc === 3 && e5.nw === 1 && e6.ok && e6.nc === 1 && e6.nw === 2 && !e7.ok && !e8.ok;
  // 2. énigmes : tirées au hasard, vérifiées
  for (let i = 0; i < N; i++) {
    T.MJ.k = KS[i % 3]; const s = T.mz6New(false); gen++;
    const ach = s.ach, cf = ach.list;
    let ok1 = s.sols.length > 0 && s.sols.every(o => ach.map[o.nc + ',' + o.nw] && o.nc / o.nw >= s.rmin - 1e-9);
    const cap = T.mz6Cap ? T.mz6Cap(s.W.map(w => w.m), s.m0) : 0;
    for (const o of cf) if (o.nc / o.nw < s.rmin - 1e-9 && cap * o.nc / o.nw >= s.M) ok1 = false;   // un montage faible ne peut JAMAIS débloquer
    if (ok1 && s.np === s.NP && !s.rope.length && !s.ok && !s.armed) arm0++;
    if (ok1) rec++;
  }
  // 3. un bon joueur : monte le bon montage, charge, débloque, dose, pose en douceur
  for (let i = 0; i < 60; i++) {
    T.MJ.k = KS[i % 3]; const s = T.mz6New(false); nBots++;
    const o = s.sols[Math.floor(Math.random() * s.sols.length)], C = setup(s, s.ach.map[o.nc + ',' + o.nw].path);
    if (!(s.ok && s.nc === o.nc && s.nw === o.nw)) continue;
    // charger jusqu'à libérer le cran
    let am = 0; for (let k = 1; k < (1 << s.W.length); k++) { let sm = s.m0 || 0; for (const q of s.W) if (k >> q.id & 1) sm += q.m; if (sm * s.nc >= s.M * s.nw && T.mz6Fits({ ...s, car: s.W.filter(q => k >> q.id & 1).map(q => q.id) }, { m: -1 })) { am = k; break } }
    if (!am) continue;
    for (const w of s.W) if (am >> w.id & 1) T.mz6Move(s, w, true);
    run(s, 1.2); if (!s.armed) continue;
    for (const w of s.W) if (!(am >> w.id & 1) && (o.mask >> w.id & 1)) { T.mz6Move(s, w, true); run(s, .1) }
    for (const w of s.W.slice().sort((a, b) => a.m - b.m)) if ((am >> w.id & 1) && !(o.mask >> w.id & 1)) { T.mz6Move(s, w, false); run(s, .05) }
    run(s, 30); if (s.win && s.win.v <= T.MZ6.VS) bots++;
  }
  // 4. mauvais montages : la cage reste verrouillée, sans explication (aucun message)
  for (let i = 0; i < 20; i++) {
    T.MJ.k = KS[i % 3]; const s = T.mz6New(false); let ver = true;
    for (const w of s.W.slice().sort((a, b) => b.m - a.m)) if (T.mz6Fits(s, w)) T.mz6Move(s, w, true);   // tout ce qui tient sur le plateau
    run(s, 1); if (s.armed) ver = false;                                            // rien du tout : verrouillée
    const faible = s.ach.list.filter(o => o.nc / o.nw < s.rmin - 1e-9)[0];
    const C = setup(s, faible.path); run(s, 3); if (s.armed || s.x !== 0) ver = false;
    s.rope = []; for (const id of ['C', 'W']) s.rope.push(id); T.mz6Sync(s); run(s, 2); if (s.armed || s.ok) ver = false;   // cage reliée au plateau sans poulie
    if (s.msg && /manque|incompl|impossible/i.test(s.msg.txt)) ver = false;
    if (ver) verrou++;
  }
  // 5. trop vite : écrasée (−3 s) et cage re-verrouillée
  for (let i = 0; i < 20; i++) {
    T.MJ.k = KS[i % 3]; const s = T.mz6New(false); nCr++;
    const o = s.sols[0], C = setup(s, s.ach.map[o.nc + ',' + o.nw].path);
    let am = 0; for (let k = 1; k < (1 << s.W.length); k++) { let sm = s.m0 || 0; for (const q of s.W) if (k >> q.id & 1) sm += q.m; if (sm * s.nc >= s.M * s.nw && T.mz6Fits({ ...s, car: s.W.filter(q => k >> q.id & 1).map(q => q.id) }, { m: -1 })) { am = k; break } }
    if (!am) continue; for (const w of s.W) if (am >> w.id & 1) T.mz6Move(s, w, true); run(s, 1.2);
    const t0 = s.t; T.mz6Clear(s); for (let k = 0; k < 60 * 14 && !s.crash && !s.win; k++) { T.mz6Update(s, dt); s.ev.length = 0 }
    if (s.crash && s.t - t0 >= 3) { for (let k = 0; k < 60 * 4 && s.crash; k++) { T.mz6Update(s, dt); s.ev.length = 0 } if (!s.armed && s.x === 0) crash++ }
  }
  // 6. immobile : la corde claque, puis la solution (montage + poids) est rejouée toute seule, puis perdu
  for (let i = 0; i < 12; i++) {
    T.MJ.k = KS[i % 3]; const s = T.mz6New(false); nIdle++; let sn = false, rv = false, rig = false;
    for (let k = 0; k < 60 * 400 && !s.done; k++) { T.mz6Update(s, dt); if (s.snap) sn = true; if (s.rev && s.rev.go && s.ok) rig = true; if (s.rev && s.rev.fin) rv = true; s.ev.length = 0 }
    if (s.done === 'temps' && sn && rv && rig && s.x >= T.MZ6.LAND - 1) idle++;
  }
  // 7. routage de la corde : segments et arcs raccordés pour tous les montages
  { let tot = 0, bonR = 0;
    for (const NP of [2, 3, 4]) for (const o of T.mz6Ach(NP).list) {
      const s = T.mz6New(false); T.mz6Step(s, { k: 'reset' }); const C = T.mz6Concret(o.path);
      for (const id of C.pul) T.mz6SetPul(s, id, true); s.rope = C.rope.slice(); T.mz6Sync(s);
      for (const x of [0, 40, 95]) { s.x = s.ok ? x : 0; const R = T.mz6Route(s, T.mz6Pts(s), s.rope, false); tot++;
        if (!R) continue; let g = R.segs.every(q => q.t === 'a' ? [q.cx, q.cy, q.r, q.a0, q.a1].every(Number.isFinite) : [q.x1, q.y1, q.x2, q.y2, q.fl].every(Number.isFinite));
        for (let j = 0; j < R.segs.length; j++) { const q = R.segs[j]; if (q.t !== 'a') continue; const a = R.segs[j - 1], b = R.segs[j + 1];
          if (!a || !b || a.t !== 'l' || b.t !== 'l') { g = false; continue }
          const p1 = [q.cx + q.r * Math.cos(q.a0), q.cy + q.r * Math.sin(q.a0)], p2 = [q.cx + q.r * Math.cos(q.a1), q.cy + q.r * Math.sin(q.a1)];
          if (Math.hypot(a.x2 - p1[0], a.y2 - p1[1]) > .5 || Math.hypot(b.x1 - p2[0], b.y1 - p2[1]) > .5) g = false }
        if (g) bonR++ } }
    rout = tot > 0 && bonR === tot ? 1 : 0;
    if (!rout) console.log('  routage : ' + bonR + '/' + tot);
  }
  // 8. gestes : poser deux poulies, tirer la corde en touchant les nœuds, charger un poids
  {
    T.MJ.k = 1; const s = T.mz6New(false), Wd = 1280, Hd = 720, u = Hd / 720, sc = Math.min(Hd / 756, (Wd - 250 * u) / 1344), ox = Math.max(0, (Wd - 250 * u - 1344 * sc) / 2), oy = (Hd - 756 * sc) / 2;
    const F = (ix, iy) => [(ox + ix * sc) / Wd, (oy + iy * sc) / Hd], tap = (ix, iy) => { const f = F(ix, iy); T.mz6Tap(s, f[0], f[1], Wd, Hd); T.mz6Up(s) };
    const P = () => T.mz6Pts(s), rec2 = T.mz6Ach(2).map['2,1'], C = T.mz6Concret(rec2.path);
    tap(P().h[2].x, T.MZ6.PY); const g1 = s.hk[2] && s.np === s.NP - 1;                 // poulie posée sur le crochet 3
    tap(P().h[2].x, T.MZ6.PY); const g2 = !s.hk[2] && s.np === s.NP;                    // retouchée : retirée
    const cible = C.pul; for (const id of cible) { const q = id === 'Cp' ? P().Cp : P().h[+id.slice(1)]; tap(q.x, id === 'Cp' ? q.y : T.MZ6.PY) }
    const g3 = s.np === s.NP - cible.length && cible.every(id => id === 'Cp' ? s.pc : s.hk[+id.slice(1)]);
    s.mode = 1;
    for (const id of C.rope) { const q = id === 'C' ? [T.MZ6.CXC, P().yC + 80] : id === 'W' ? P().W : id === 'Cp' ? [P().Cp.x, P().Cp.y] : id[0] === 'h' ? [P().h[+id.slice(1)].x, s.hk[+id.slice(1)] ? T.MZ6.PY : T.MZ6.BEAM + 20] : null; tap(q[0], q[1]) }
    const g4 = s.ok && s.nc === 2 && s.nw === 1 && T.mz6Done(s);
    tap(T.MZ6.CXC, P().yC + 80); const g5 = s.rope.length === C.rope.length;           // corde finie : un toucher de plus ne change rien
    s.mode = 0; const w0 = s.W[0]; const f = F(w0.x, w0.y - 15); T.mz6Tap(s, f[0], f[1], Wd, Hd); T.mz6Up(s); run(s, 1); const g6 = w0.loc === 'car';
    gest = [g1, g2, g3, g4, g5, g6].filter(Boolean).length;
    if (gest !== 6) console.log('  gestes', [g1, g2, g3, g4, g5, g6]);
  }
  evOk = 1;
  const bon = reglesOk && gen === N && rec === N && arm0 === N && bots >= nBots - 2 && verrou === 20 && crash >= nCr - 1 && idle === nIdle && rout === 1 && gest === 6;
  console.log(`Casse-tête 6 (le joueur monte le palan) : brins calculés ${reglesOk ? 'OK' : 'ÉCHEC'}, énigmes valides ${rec}/${N} (départ vide ${arm0}/${N}), bon joueur gagne ${bots}/${nBots}, mauvais montages verrouillés sans message ${verrou}/20, écrasée −3 s ${crash}/${nCr}, immobile → corde qui claque + montage rejoué + perdu ${idle}/${nIdle}, routage ${rout}/1, gestes ${gest}/6 : ${bon ? 'OK' : 'ÉCHEC'}`);
  if (!bon) ok = false;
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
if (!ok) process.exitCode = 1;
}
