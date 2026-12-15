#!/usr/bin/env node
/** Teste les règles : composition de la roue, 200 parties complètes simulées (aucun cadeau perdu ni dupliqué, la partie se termine). */
const { charger } = require('./_faux-navigateur');
const fs = require('fs');
// les choix de l'utilisateur sont simulés : on remplace l'interface par des réponses automatiques
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8');
const mains = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
let code = mains[mains.length - 1][1];
code = code
  .replace("function mjClocher(me){", "function mjClocher(me){return Promise.resolve(Math.random()<.7);")   // v3.130 : (plus « async » dans le code : l'ancien remplacement ne s'appliquait plus et le test s'arrêtait en silence)
  .replace("function mjDuel(a,b){", "function mjDuel(a,b){return Promise.resolve(Math.random()<.5?a:b);")   // le duel demande un vrai écran : le gagnant est tiré au hasard
  .replace("async function mjCase(me){", "async function mjCase(me){return Math.random()<.7;")   // les mini-jeux demandent un vrai écran : ici réussis 7 fois sur 10
  .replace("function ov(html,cls=''){", "function ov(html,cls=''){globalThis.__html=html;")
  .replace(/function waitTap\(el,delay=800\)\{[^\n]*\n/, "function waitTap(el,delay=800){return Promise.resolve()}\n")
  .replace(/function pick\(el,sel=[^\n]*\n/, "function pick(el,sel){const h=globalThis.__html||'';let m=[...h.matchAll(/<button class=\"tag([^\"]*)\" data-g=\"(\\w+)\" data-p=\"(\\w*)\" (disabled)?/g)].filter(x=>!x[4]);if(m.length){const c=m[Math.floor(Math.random()*m.length)];return Promise.resolve({dataset:{g:c[2],p:c[3]}})}m=[...h.matchAll(/<button class=\"who\"[^>]*data-p=\"(\\d)\"/g)];const c=m[Math.floor(Math.random()*m.length)];return Promise.resolve({dataset:{p:c[1]}})}\n")
  .replace("const sleep=ms=>new Promise(r=>setTimeout(r,ms));", "const sleep=ms=>Promise.resolve();");
const tmp = require('path').join(__dirname, '_tmp-index.html');
const parts = html.split(mains[mains.length - 1][1]);
fs.writeFileSync(tmp, parts[0] + code + parts[1]);
const T = charger(tmp, 'newState,pickSeg,resolveSeg,gameOver,buildLayout,setS:v=>{S=v},getS:()=>S,PLAYERS');
fs.unlinkSync(tmp);
let erreurs = 0, fini = false;
process.on('exit', c => { if (!fini) { console.log('ECHEC : le test s\'est arrêté avant la fin (une promesse ne se termine jamais)'); process.exitCode = 1; } });
const SPEC = ['vol', 'echange', 'double', 'bouclier', 'autre', 'pas', 'duel'];
const ordres = new Set();
for (let i = 0; i < 500; i++) {
  const L = T.buildLayout(), c = {}; L.forEach(x => c[x.k] = (c[x.k] || 0) + 1);
  const ds = L.filter(x => x.k === 'gift').map(x => x.d);
  let cotea = 0; for (let j = 0; j < L.length; j++) { const a = L[j].k, b = L[(j + 1) % L.length].k; if (a === b) cotea++; }   // v3.117 : jamais deux cases identiques côte à côte
  const ids = new Set(L.map(x => x.id));
  if (L.length !== 24 || c.mystery || c.choix || c.gift !== 3 || SPEC.some(k => c[k] !== 3) || cotea || ids.size !== 24) {
    erreurs++; console.log('ERREUR roue', JSON.stringify(c), 'cadeaux côte à côte :', cotea);
  }
  ordres.add(L.map(x => x.k).join(','));
}
if (ordres.size < 200) { erreurs++; console.log('ERREUR : l’ordre des cases n’est pas assez mélangé', ordres.size); }
console.log('Roue : 24 cases (3 de chacune des 8 sortes), jamais deux cases identiques côte à côte, ordre mélangé (' + ordres.size + ' ordres sur 500 roues) :', erreurs ? 'ECHEC' : 'OK');
// v3.142 : au premier lancer de chaque joueur, jamais une case impossible (aucun cadeau en jeu : ni vol, ni échange, ni bouclier, ni duel)
{
  T.setS(T.newState()); const St = T.getS(); let mauvais = 0, vus = new Set();
  for (let me = 0; me < 5; me++) { St.current = me; for (let i = 0; i < 3000; i++) { const k = St.layout[T.pickSeg()].k; vus.add(k); if (['vol', 'echange', 'bouclier', 'duel'].includes(k)) mauvais++; } }
  if (mauvais || !['gift', 'double', 'autre', 'pas'].every(k => vus.has(k))) { erreurs++; console.log('ERREUR premier lancer : cases impossibles tirées =', mauvais, [...vus].join(',')); }
  // dès qu'un autre joueur a un cadeau, le vol redevient possible pour un joueur qui n'a pas encore lancé
  St.players[1].gifts.push(St.next++); St.current = 0; let vol = 0; for (let i = 0; i < 3000; i++) if (St.layout[T.pickSeg()].k === 'vol') vol++;
  if (!vol) { erreurs++; console.log('ERREUR : le vol devrait redevenir possible'); }
  console.log('Premier lancer de chaque joueur : jamais de case impossible :', erreurs ? 'ECHEC' : 'OK');
}
(async () => {
  const stats = {};
  for (const lancers of [10, 40, 120, 300]) {
    for (let g = 0; g < 50; g++) {
      const S = T.newState({}); T.setS(S);
      let n = 0, guard = 0;
      while (n < lancers && guard < 5000) { guard++; S.current = Math.floor(Math.random() * 5); const r = await T.resolveSeg(S.layout[T.pickSeg()]); if (r !== 'relaunch') n++; }
      const all = S.players.flatMap(p => p.gifts), set = new Set(all);
      // v3.107 : sac sans limite ; chaque cadeau garde un identifiant unique invisible, aucun n'est perdu ni dupliqué
      if (guard >= 5000 || all.length !== S.next - 1 || set.size !== all.length || S.layout.length !== 24 || T.gameOver()) { erreurs++; console.log('ERREUR partie', lancers); }
      (stats[lancers] = stats[lancers] || []).push(all.length);
    }
  }
  for (const t in stats) console.log(`  ${t} lancers : ${(stats[t].reduce((a, b) => a + b, 0) / stats[t].length).toFixed(0)} cadeaux en moyenne`);
  console.log('200 parties simulées :', erreurs ? 'ECHEC' : 'OK, aucune anomalie');
  fini = true; process.exit(erreurs ? 1 : 0);
})();
