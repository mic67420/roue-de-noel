// Teste les règles du mini-jeu du traîneau sans écran : un joueur qui esquive doit gagner, un joueur immobile doit perdre.
const { charger } = require('./_faux-navigateur.js');
const T = charger(null, 'mjdNew,mjdUpdate,mjNew,mjUpdate,mjcNew,mjcUpdate,mjtNew,mjtUpdate,mjtHop,mjpNew,mjpUpdate,mjpLane,mjgNew,mjgUpdate,mjgLane,mjgMove,mjkNew,mjkUpdate,mjkTir,mjkPos,mjqNew,mjqUpdate,mjqDrop,mjeNew,mjeUpdate,mjeDrop');
let ok = true;
const dt = 1 / 60, MJ_ZS = .86;
function jouer(easy, bot) {
  const s = T.mjNew(easy);
  let n = 0;
  while (!s.done && n++ < 60 * 80) {
    if (bot) {          // robot : va vers la zone libre la plus proche, en regardant les obstacles qui arrivent
      let best = 0, bs = 1e9;
      for (let c = -1; c <= 1.001; c += .05) {
        let danger = 0;
        for (const o of s.obj) if (o.type === 'obst' && o.z > MJ_ZS - .5 && o.z < MJ_ZS + .05) { const ta = Math.max(0, (MJ_ZS - .035 - o.z) / s.spd), pos = o.wx + (o.vx || 0) * ta; if (Math.abs(pos - c) < o.hw + s.hw + .12) danger += 1000; }
        const sc = danger + Math.abs(c - s.x);
        if (sc < bs) { bs = sc; best = c; }
      }
      s.tx = best;
    }
    T.mjUpdate(s, dt);
  }
  return s;
}
for (const easy of [false, true]) {
  let gagnes = 0, N = 60, perdusIdle = 0;
  for (let i = 0; i < N; i++) { if (jouer(easy, true).done === 'win') gagnes++; if (jouer(easy, false).done === 'lose') perdusIdle++; }
  const bon = gagnes >= N * (easy ? .95 : .35) && perdusIdle >= N * (easy ? .3 : .95);
  console.log(`${easy ? 'Alix (facile)' : 'Adultes     '} : un joueur qui esquive gagne ${gagnes}/${N} fois ; un joueur immobile perd ${perdusIdle}/${N} fois`, bon ? 'OK' : 'ÉCHEC');
  if (!bon) ok = false;
}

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
function mjtX(R, o, t) { const P = 24; return -9 + ((((o.x0 + R.dir * o.v * t) % P) + P) % P); }
function traversee(easy, bot) {
  const s = T.mjtNew(easy); let n = 0;
  while (!s.done && n++ < 60 * 150) {
    if (bot && !s.hop && s.stun <= 0) {
      const nr = s.rows[s.r + 1];
      let ok2 = true;
      if (nr && nr.t === 'lane') {
        for (const o of nr.objs) for (let k = 0; k <= 12; k++) {
          const tt = s.t + k * .03 + .02;
          if (Math.abs(mjtX(nr, o, tt) - s.c) < o.hw + .55) ok2 = false;
        }
      } else if (nr && nr.t === 'safe' && nr.blk.some(b => b.c === s.c)) {
        T.mjtHop(s, s.c < 3 ? 1 : -1, 0); ok2 = false;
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
const s = jouer(false, true);
console.log('Durée adultes', s.D, 's, cœurs', s.max, '| Alix durée 30 s, cœurs 3');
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
  const ok = choc && s2.lives === 3 && vole && s3.hits === 0;
  console.log('Luge, règles (choc = −1 cœur, voie libre = rien, tremplin = survol) :', ok ? 'OK' : 'ÉCHEC', s.lives, s2.lives, vole, s3.hits);
  if (!ok) process.exitCode = 1;
}

// --- mini-jeu : le clocher (défi du double cadeau) : empiler des pierres au bon moment ---
{
  const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += Math.random(); return (u - 3) * Math.SQRT2; };
  function partieClocher(easy, mode, sigma) {   // sigma = imprécision du doigt en secondes
    const s = T.mjqNew(easy); let n = 0, cible = null, prev = null;
    while (!s.done && !s.fin && n++ < 60 * 400) {
      if (s.mv) {
        const m = s.mv, top = s.blocks[s.blocks.length - 1];
        if (cible === null || cible.id !== s.n + '_' + s.blocks.length) {
          cible = { id: s.n + '_' + s.blocks.length, x: top[m.ax] + m.v * sigma * (mode === 'bot' ? gauss() : 0) }; prev = null;
        }
        const d = m.pos - cible.x;
        if (mode === 'bot' && prev !== null && Math.sign(d) !== Math.sign(prev)) T.mjqDrop(s);
        if (mode === 'hasard' && Math.random() < 1 / 40) T.mjqDrop(s);
        prev = d;
      }
      T.mjqUpdate(s, dt); s.ev.length = 0;
    }
    return s;
  }
  const N = 60; let bonP = 0, bonM = 0, bonL = 0, idle = 0, hasard = 0, aBot = 0, aIdle = 0;
  for (let i = 0; i < N; i++) {
    if (partieClocher(false, 'bot', .012).fin) bonP++;
    if (partieClocher(false, 'bot', .030).fin) bonM++;
    if (partieClocher(false, 'bot', .055).fin) bonL++;
    if (partieClocher(false, 'idle').fin) idle++;
    if (partieClocher(false, 'hasard').fin) hasard++;
    if (partieClocher(true, 'bot', .12).fin) aBot++;
  }
  for (let i = 0; i < 5; i++) { const s = partieClocher(true, 'idle'); if (s.fin) aIdle++; }
  const bon = bonP >= N * .5 && bonP > bonL && hasard <= N * .02 && idle === 0 && aBot >= N * .95 && aIdle === 0;
  console.log(`Clocher : adultes précis (±12 ms) ${bonP}/${N}, moyens (±30 ms) ${bonM}/${N}, brouillons (±55 ms) ${bonL}/${N}, immobiles ${idle}/${N}, au hasard ${hasard}/${N} ; Alix (±120 ms) ${aBot}/${N}`, bon ? 'OK' : 'ÉCHEC');
  if (!bon) process.exitCode = 1;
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
  if (!ok) process.exitCode = 1;
}
