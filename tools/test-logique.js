#!/usr/bin/env node
/** Teste les règles : composition de la roue, 200 parties complètes simulées (aucun cadeau perdu ni dupliqué, la partie se termine). */
const { charger } = require('./_faux-navigateur');
const fs = require('fs');
// les choix de l'utilisateur sont simulés : on remplace l'interface par des réponses automatiques
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8');
const mains = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
let code = mains[mains.length - 1][1];
code = code
  .replace("function mjNotreDame(me){", "function mjNotreDame(me){return Promise.resolve(Math.random()<.6);")
  .replace("function mjEglise(me){", "function mjEglise(me){return Promise.resolve(Math.random()<.9);")   // v3.156 : église d'Alix
  .replace("function mjDuel(a,b){", "function mjDuel(a,b){return Promise.resolve(Math.random()<.5?a:b);")   // le duel demande un vrai écran : le gagnant est tiré au hasard
  .replace("async function mjCase(me){", "async function mjCase(me){return Math.random()<.7;")   // les mini-jeux demandent un vrai écran : ici réussis 7 fois sur 10
  .replace("function ov(html,cls=''){", "function ov(html,cls=''){globalThis.__html=html;")
  .replace(/function waitTap\(el,delay=800\)\{[^\n]*\n/, "function waitTap(el,delay=800){return Promise.resolve()}\n")
  .replace(/function pick\(el,sel=[^\n]*\n/, "function pick(el,sel){const h=globalThis.__html||'';let m=[...h.matchAll(/<button class=\"tag([^\"]*)\" data-g=\"(\\w+)\" data-p=\"(\\w*)\" (disabled)?/g)].filter(x=>!x[4]);if(m.length){const c=m[Math.floor(Math.random()*m.length)];return Promise.resolve({dataset:{g:c[2],p:c[3]}})}m=[...h.matchAll(/<button class=\"who\"[^>]*data-p=\"(\\d)\"/g)];const c=m[Math.floor(Math.random()*m.length)];return Promise.resolve({dataset:{p:c[1]}})}\n")
  .replace("const sleep=ms=>new Promise(r=>setTimeout(r,ms));", "const sleep=ms=>Promise.resolve();");
const tmp = require('path').join(__dirname, '_tmp-index.html');
const parts = html.split(mains[mains.length - 1][1]);
fs.writeFileSync(tmp, parts[0] + code + parts[1]);
const T = charger(tmp, 'newState,weightedPlayer,pickSeg,resolveSeg,gameOver,buildLayout,setS:v=>{S=v},getS:()=>S,PLAYERS');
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
  if (L.length !== 24 || c.mystery || c.choix || c.gift !== 4 || SPEC.some(k => c[k] !== ({duel:4,double:3,vol:3,echange:3,bouclier:3,autre:2,pas:2})[k]) || cotea || ids.size !== 24) {
    erreurs++; console.log('ERREUR roue', JSON.stringify(c), 'cadeaux côte à côte :', cotea);
  }
  ordres.add(L.map(x => x.k).join(','));
}
if (ordres.size < 200) { erreurs++; console.log('ERREUR : l’ordre des cases n’est pas assez mélangé', ordres.size); }
console.log('Roue : 24 cases (mini-jeu 4, duel 4, ×2/vol/échange/bouclier 3, autre 2, pas de chance 2), jamais deux cases identiques côte à côte, ordre mélangé (' + ordres.size + ' ordres sur 500 roues) :', erreurs ? 'ECHEC' : 'OK');
// v3.242 : plus de règle au premier lancer : les 8 sortes de cases peuvent sortir dès le début
{
  T.setS(T.newState()); const St = T.getS(); const vus = new Set();
  for (let me = 0; me < 5; me++) { St.current = me; for (let i = 0; i < 3000; i++) vus.add(St.layout[T.pickSeg()].k); }
  if (vus.size < 8) { erreurs++; console.log('ERREUR premier lancer : toutes les cases doivent pouvoir sortir', [...vus].join(',')); }
  console.log('Premier lancer : toutes les cases possibles :', vus.size === 8 ? 'OK' : 'ECHEC');
}
// v3.244 : une manche = chaque joueur désigné une seule fois avant que quelqu'un repasse
{
  T.setS(T.newState()); const St = T.getS(); let ok = true; const cpt = [0,0,0,0,0];
  for (let m = 0; m < 400 && ok; m++) { const vus = new Set(); for (let i = 0; i < 5; i++) { const j = T.weightedPlayer(); if (vus.has(j)) ok = false; vus.add(j); cpt[j]++; } if (vus.size !== 5) ok = false; }
  if (!ok) { erreurs++; console.log('ERREUR manche : un joueur est repassé avant la fin de la manche'); }
  console.log('Manches : chacun une fois par manche (400 manches) :', ok ? 'OK' : 'ECHEC', cpt.join('/'));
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
      if (guard >= 5000 || all.length !== S.next - 1 || set.size !== all.length || S.layout.length !== 24 || (()=>{const N={gift:4,duel:4,double:3,vol:3,echange:3,bouclier:3,autre:2,pas:2},c={};S.layout.forEach((x,i)=>{c[x.k]=(c[x.k]||0)+1;if(x.k===S.layout[(i+1)%24].k)c.adj=1});return c.adj||Object.keys(N).some(k=>c[k]!==N[k])})() || T.gameOver()) { erreurs++; console.log('ERREUR partie', lancers); }
      (stats[lancers] = stats[lancers] || []).push(all.length);
    }
  }
  for (const t in stats) console.log(`  ${t} lancers : ${(stats[t].reduce((a, b) => a + b, 0) / stats[t].length).toFixed(0)} cadeaux en moyenne`);
  console.log('200 parties simulées :', erreurs ? 'ECHEC' : 'OK, aucune anomalie');
  fini = true; process.exit(erreurs ? 1 : 0);
})();
