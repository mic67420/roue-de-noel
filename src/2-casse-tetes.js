/* ============ CASSE-TÊTES (v3.195, adultes seulement pour l'instant) ============
   Tableaux vus de DESSUS sur un plateau généré par Gemini (assets/casse-tetes/cN_*.jpg, clé d'image `cN_plateau`).
   Les pièces, les repères et les animations sont dessinés par le code. 2 minutes, une seule chance.
   Casse-tête 1 : « L'embouteillage de traîneaux » (type Rush Hour) : on fait glisser les traîneaux et les rennes
   pour libérer le traîneau rouge, qui doit sortir par le tapis rouge à droite. */
const MZ1={C:10,R:5,EX:2,IX:158,IY:121.5,CW:103,SX:95,SY:50,SW:1205,SH:656};   // plateau 10×5 cases ; coordonnées en pixels de l'image 1344×756
/* ---- règles (testables sans écran) ---- */
function mz1Occ(veh,skip){const o=new Array(MZ1.C*MZ1.R).fill(-1);for(const v of veh){if(v===skip)continue;const p=Math.round(v.p);for(let i=0;i<v.len;i++){const c=v.h?p+i:v.c,r=v.h?v.r:p+i;o[r*MZ1.C+c]=v.id}}return o}
function mz1Range(veh,v){   // positions libres (min..max) le long de l'axe, les autres véhicules étant à leur place entière
  const o=mz1Occ(veh,v),p=Math.round(v.p),max=v.h?MZ1.C:MZ1.R,at=q=>v.h?o[v.r*MZ1.C+q]:o[q*MZ1.C+v.c];
  let lo=p,hi=p;while(lo>0&&at(lo-1)<0)lo--;while(hi+v.len<max&&at(hi+v.len)<0)hi++;return{lo,hi};
}
/* BFS (coups de n'importe quelle longueur = 1 coup) depuis les positions entières des véhicules : renvoie la liste [[véhicule, position],…] la plus courte, ou null (limite = nombre d'états étudiés) */
function mz1Bfs(veh,limite){
  const C=MZ1.C,R=MZ1.R,n=veh.length,pk=a=>{let k=0;for(let i=0;i<n;i++)k=k*10+a[i];return k},start=veh.map(v=>Math.round(v.p)),prev=new Map([[pk(start),null]]);let fr=[start],bud=limite||200000;
  const o=new Int8Array(C*R);
  while(fr.length&&bud>0){
    const nx=[];
    for(const a of fr){
      if(a[0]===C-2){const out=[];let kk=pk(a);while(prev.get(kk)){const m=prev.get(kk);out.push([m.i,m.q]);kk=m.from}return out.reverse()}
      bud--;o.fill(-1);
      for(let i=0;i<n;i++){const v=veh[i];for(let j=0;j<v.len;j++)o[(v.h?v.r:a[i]+j)*C+(v.h?a[i]+j:v.c)]=i}
      const ka=pk(a);
      for(let i=0;i<n;i++){const v=veh[i],p=a[i],max=v.h?C:R;
        let lo=p,hi=p;if(v.h){while(lo>0&&o[v.r*C+lo-1]<0)lo--;while(hi+v.len<max&&o[v.r*C+hi+v.len]<0)hi++}else{while(lo>0&&o[(lo-1)*C+v.c]<0)lo--;while(hi+v.len<max&&o[(hi+v.len)*C+v.c]<0)hi++}
        for(let q=lo;q<=hi;q++){if(q===p)continue;const b=a.slice();b[i]=q;const kk=pk(b);if(!prev.has(kk)){prev.set(kk,{from:ka,i,q});nx.push(b)}}}
    }
    fr=nx;
  }
  return null;
}
/* Bibliothèque de départs (fabriquée hors jeu, chaque puzzle est vérifié résoluble) : clé = nombre minimal de coups, valeur = puzzles
   « h len ligne colonne » par véhicule (h=1 horizontal) ; le premier véhicule est le traîneau rouge. */
const MZ1_LIB={"5":["1221 0229 0202 1313 0237 1306 1303 1316 1231 0300 0226 1245 0234","1222 0239 0202 1314 0227 1307 1303 1317 1232 0310 0226 1246 0224","1222 0239 0202 1313 0227 1306 1303 1316 1231 0300 0226 1245 0234","1221 0239 0202 1314 0227 1307 1303 1317 1232 0310 0226 1247 0224","1222 0239 0202 1314 0227 1306 1303 1317 1232 0320 0226 1244 0224","1222 0229 0202 1313 0227 1307 1303 1317 1232 0300 0206 1248 0224","1221 0239 0202 1313 0227 1306 1303 1317 1232 0300 0226 1247 0234","1221 0239 0202 1313 0227 1306 1303 1317 1230 0300 0216 1245 0224","1223 0229 0202 1313 0237 1307 1304 1316 1231 0300 0226 1248 0234","1222 0229 0202 1314 0237 1307 1303 1317 1232 0310 0236 1248 0234","1221 0229 0202 1313 0227 1307 1304 1316 1232 0320 0236 1248 0234","1221 0229 0202 1314 0237 1307 1304 1317 1231 0320 0226 1244 0224","1224 0217 0209 0235 1305 0323 0210 1238 1211 1248 0204 1236","1224 0217 0209 0235 1306 0323 0200 1238 1212 1248 0204 1236","1224 0217 0209 0235 1306 0313 0230 1238 1210 1248 0204 1236","1224 0217 0209 0235 1305 0303 0230 1238 1210 1246 0204 1236","1224 0217 0209 0235 1305 0303 0220 1238 1210 1248 0204 1236","1224 0217 0209 0235 1305 0313 0200 1238 1211 1248 0204 1236","1224 0217 0209 0235 1306 0323 0220 1238 1210 1248 0204 1236","1225 0217 0219 0235 1305 0303 0220 1238 1210 1248 0204 1236","1224 0217 0209 0235 1305 0323 0220 1238 1211 1247 0204 1236","1224 0217 0209 0235 1305 0313 0200 1238 1211 1246 0204 1236","1225 0217 0219 0235 1306 0323 0230 1238 1211 1246 0204 1236","1225 0217 0219 0235 1305 0303 0220 1238 1210 1246 0204 1236","1225 0218 1342 0311 0304 1245 0312 0207 1247 0203 1208 1238","1225 0218 1340 0311 0304 1245 0312 0207 1247 0213 1208 1238","1225 0218 1341 0301 0314 1246 0312 0207 1248 0203 1208 1238","1225 0218 1341 0311 0314 1246 0312 0207 1248 0213 1208 1238","1225 0218 1342 0301 0304 1245 0312 0207 1248 0203 1208 1237","1225 0228 1342 0301 0304 1245 0312 0207 1247 0203 1208 1236","1225 0218 1342 0301 0314 1245 0302 0207 1248 0203 1208 1237","1225 0218 1342 0311 0304 1245 0312 0207 1247 0203 1208 1233","1225 0218 1342 0321 0304 1245 0302 0207 1247 0213 1208 1238","1225 0218 1342 0301 0304 1245 0312 0207 1247 0203 1208 1238","1225 0218 1342 0301 0304 1246 0302 0207 1248 0203 1208 1238","1225 0228 1341 0311 0324 1245 0302 0207 1248 0213 1208 1236","1222 0310 1237 1235 1347 1307 0201 0221 1245 0232 0233 0229 1205 0224 1216","1222 0320 1238 1235 1347 1307 0201 0231 1244 0232 0233 0219 1205 0214 1212","1221 0320 1238 1236 1346 1307 0201 0231 1244 0232 0233 0219 1203 0214 1212","1221 0320 1237 1234 1347 1305 0201 0231 1243 0232 0223 0219 1202 0214 1212"],"6":["1222 0229 0202 1313 0227 1307 1304 1316 1230 0300 0226 1245 0234","1222 0229 0202 1314 0227 1307 1303 1317 1232 0310 0226 1247 0234","1221 0229 0202 1313 0227 1307 1303 1317 1232 0310 0236 1247 0224","1221 0229 0202 1314 0227 1306 1303 1317 1230 0300 0226 1247 0224","1222 0229 0202 1314 0227 1307 1303 1317 1231 0310 0226 1247 0234","1222 0239 0202 1314 0227 1306 1303 1317 1231 0300 0226 1246 0234","1222 0229 0202 1313 0227 1307 1304 1316 1230 0300 0226 1248 0234","1221 0229 0202 1313 0237 1307 1303 1317 1230 0300 0226 1248 0224","1221 0229 0202 1314 0237 1306 1303 1317 1232 0310 0226 1248 0224","1222 0229 0202 1313 0227 1307 1303 1317 1232 0320 0236 1248 0224","1223 0229 0202 1314 0227 1307 1303 1317 1231 0320 0226 1248 0234","1222 0219 0202 1313 0237 1307 1304 1316 1232 0310 0226 1248 0224","1224 0217 0219 0235 1305 0323 0220 1238 1212 1248 0204 1236","1224 0217 0219 0235 1306 0323 0230 1238 1210 1248 0204 1236","1224 0217 0219 0235 1305 0323 0220 1238 1210 1248 0204 1236","1224 0217 0219 0235 1307 0303 0230 1238 1211 1246 0204 1236","1224 0217 0219 0235 1305 0303 0220 1238 1210 1248 0204 1236","1224 0217 0219 0235 1305 0303 0230 1238 1210 1248 0204 1236","1224 0217 0219 0235 1305 0313 0230 1238 1210 1246 0204 1236","1224 0217 0219 0235 1305 0323 0210 1238 1212 1247 0204 1236","1224 0217 0219 0235 1306 0313 0200 1238 1211 1246 0204 1236","1224 0217 0219 0235 1306 0303 0220 1238 1210 1247 0204 1236","1220 0223 1204 1334 1212 1244 0214 0222 0231 1237 1247 1242","1220 0223 1202 1335 1212 1244 0214 0222 0231 1238 1248 1242","1224 1216 0230 1208 0201 1237 0229 0205 1320 0218 0226 1245","1224 1216 0220 1208 0201 1237 0229 0205 1321 0218 0226 1245","1224 1216 0220 1208 0201 1237 0229 0205 1321 0218 0226 1246","1224 1216 0230 1208 0201 1237 0229 0205 1321 0218 0226 1246","1224 1216 0220 1207 0201 1238 0219 0205 1321 0218 0226 1245","1224 1216 0220 1207 0201 1237 0219 0205 1321 0218 0226 1245","1224 1216 0200 1208 0201 1237 0219 0205 1321 0218 0226 1245","1224 1216 0210 1208 0201 1238 0219 0205 1321 0218 0226 1246","1224 1216 0210 1208 0201 1237 0219 0205 1321 0218 0226 1245","1224 1216 0230 1208 0201 1237 0219 0205 1320 0218 0226 1245","1223 1214 0230 1208 0201 1237 0219 0225 1320 0218 0226 1246","1223 1212 0230 1205 0201 1237 0219 0225 1320 0218 0226 1246","1221 0310 1238 1236 1346 1307 0201 0231 1244 0232 0223 0219 1203 0214 1212","1221 0310 1238 1235 1345 1305 0201 0231 1243 0232 0223 0219 1203 0214 1212","1221 0320 1237 1235 1345 1307 0201 0231 1243 0232 0223 0219 1202 0214 1212","1221 0320 1237 1234 1345 1306 0201 0231 1243 0232 0223 0239 1204 0214 1212"],"7":["1221 0229 0202 1314 0227 1306 1303 1317 1230 0300 0226 1246 0234","1221 0229 0202 1313 0237 1307 1304 1317 1230 0300 0226 1248 0224","1222 0229 0202 1314 0237 1307 1303 1317 1231 0310 0226 1248 0224","1221 0229 0202 1314 0237 1307 1304 1317 1231 0320 0226 1248 0224","1222 0229 0202 1314 0227 1307 1304 1317 1232 0310 0236 1248 0224","1220 0215 1240 1204 0235 0226 0228 1330 0213 0233 1317 0227 0201","1221 0215 1241 1203 0235 0226 0228 1330 0213 0233 1317 0227 0201","1221 0205 1241 1202 0225 0226 0238 1330 0213 0233 1316 0237 0201","1221 0205 1240 1203 0225 0236 0238 1330 0213 0233 1316 0227 0201","1220 0205 1240 1202 0225 0226 0238 1330 0213 0233 1316 0237 0201","1221 0205 1240 1203 0225 0236 0228 1330 0213 0233 1316 0237 0201","1221 0205 1241 1203 0225 0236 0228 1330 0213 0233 1317 0237 0201","1221 0205 1241 1202 0235 0236 0228 1330 0213 0233 1316 0227 0201","1221 0205 1240 1203 0225 0226 0238 1330 0213 0233 1316 0237 0201","1220 0205 1240 1203 0225 0236 0228 1330 0213 0233 1317 0237 0201","1221 0205 1240 1202 0225 0206 0238 1330 0213 0233 1317 0237 0201","1221 0205 1240 1202 0225 0226 0238 1330 0213 0233 1316 0237 0201","1224 1233 1344 0311 0216 1205 1307 0239 1222 0219 1302 0232 1247","1224 1233 1344 0321 0226 1205 1307 0239 1222 0219 1302 0232 1247","1224 1236 1343 0321 0216 1205 1307 0239 1222 0219 1302 0232 1247","1224 1237 1343 0301 0216 1205 1307 0239 1222 0219 1302 0232 1247","1224 1233 1343 0321 0216 1205 1307 0239 1222 0219 1302 0232 1246","1224 1234 1343 0311 0226 1205 1307 0239 1222 0219 1302 0232 1246","1224 1234 1343 0301 0226 1205 1307 0239 1222 0219 1302 0232 1247","1224 1233 1343 0321 0226 1205 1307 0239 1222 0219 1302 0232 1246","1224 1235 1343 0311 0216 1205 1307 0239 1222 0219 1301 0232 1246","1224 1237 1344 0311 0216 1205 1307 0239 1222 0219 1302 0232 1247","1224 1235 1344 0321 0216 1205 1307 0239 1222 0219 1301 0232 1247","1224 1233 1343 0311 0216 1205 1307 0239 1222 0219 1302 0232 1246","1221 0320 1236 1234 1345 1305 0201 0231 1243 0232 0223 0229 1203 0214 1212","1221 0320 1237 1234 1345 1306 0201 0231 1243 0232 0223 0229 1204 0214 1212","1221 0300 1236 1234 1345 1306 0201 0231 1243 0232 0223 0229 1203 0214 1212","1221 0300 1237 1234 1345 1306 0201 0231 1243 0232 0223 0229 1204 0214 1212","1221 0310 1236 1233 1347 1306 0201 0231 1245 0232 0213 0229 1204 0214 1218","1221 0300 1236 1233 1347 1306 0201 0231 1245 0232 0213 0229 1204 0214 1218","1221 0300 1235 1233 1347 1306 0201 0231 1245 0232 0213 0229 1203 0214 1218","1221 0310 1235 1233 1347 1307 0201 0231 1245 0232 0213 0229 1204 0214 1217","1221 0320 1238 1236 1345 1307 0201 0231 1243 0232 0223 0219 1203 0214 1217","1221 0300 1238 1236 1345 1307 0201 0231 1243 0232 0213 0219 1203 0224 1215","1221 0300 1238 1234 1345 1305 0201 0231 1243 0232 0223 0219 1203 0214 1215"],"8":["1221 0205 1240 1203 0225 0236 0228 1330 0213 0233 1316 0227 0201","1220 0205 1240 1203 0225 0236 0228 1330 0213 0233 1316 0227 0201","1220 0205 1240 1202 0235 0226 0228 1330 0213 0233 1316 0227 0201","1221 0205 1241 1202 0225 0226 0228 1330 0213 0233 1316 0237 0201","1220 0205 1240 1203 0225 0226 0228 1330 0213 0233 1316 0237 0201","1221 0205 1240 1202 0225 0226 0238 1330 0213 0233 1316 0227 0201","1221 0205 1241 1202 0225 0226 0238 1330 0213 0233 1317 0227 0201","1221 0205 1241 1202 0225 0226 0238 1330 0213 0233 1316 0227 0201","1221 0205 1241 1203 0225 0226 0228 1330 0213 0233 1317 0237 0201","1220 0205 1240 1203 0225 0226 0228 1330 0213 0233 1317 0237 0201","1221 0205 1241 1203 0225 0216 0238 1330 0213 0233 1317 0227 0201","1220 0205 1241 1202 0225 0206 0238 1330 0213 0233 1317 0227 0201","1224 1233 1343 0301 0216 1205 1307 0239 1222 0219 1302 0232 1246","1224 1235 1343 0321 0216 1205 1307 0239 1222 0219 1302 0232 1246","1224 1237 1343 0301 0216 1205 1307 0239 1222 0219 1302 0232 1246","1224 1233 1343 0301 0226 1205 1307 0239 1222 0219 1302 0232 1246","1224 1235 1343 0311 0216 1205 1307 0239 1222 0219 1302 0232 1246","1224 1235 1343 0301 0216 1205 1307 0239 1222 0219 1302 0232 1247","1224 1236 1343 0301 0216 1205 1307 0239 1222 0219 1302 0232 1247","1224 1236 1344 0311 0216 1205 1307 0239 1222 0219 1302 0232 1247","1224 1233 1344 0301 0216 1205 1307 0239 1222 0219 1302 0232 1247","1224 1235 1344 0321 0216 1205 1307 0239 1222 0219 1302 0232 1247","1224 1234 1344 0301 0216 1205 1307 0239 1222 0219 1302 0232 1247","1224 1234 1343 0301 0226 1205 1307 0239 1222 0219 1302 0232 1246","1225 0234 0310 0206 1207 1248 1242 0201 0218 1322 1337 0221 1235","1225 0234 0300 0206 1207 1248 1242 0211 0218 1322 1337 0231 1235","1225 0234 0310 0206 1207 1246 1241 0201 0218 1322 1337 0221 1235","1225 0234 0310 0206 1208 1248 1242 0211 0218 1322 1337 0231 1235","1225 0234 0300 0206 1208 1245 1241 0201 0218 1322 1337 0221 1235","1225 0234 0300 0206 1207 1245 1240 0201 0218 1322 1337 0221 1235","1225 0234 0320 0206 1207 1246 1241 0201 0218 1322 1337 0221 1235","1225 0234 0320 0206 1208 1247 1242 0201 0218 1322 1337 0221 1235","1225 0234 0310 0206 1208 1246 1241 0201 0218 1322 1337 0221 1235","1225 0234 0320 0206 1207 1247 1242 0211 0218 1322 1337 0231 1235","1225 0234 0320 0206 1207 1248 1242 0201 0218 1322 1337 0221 1235","1225 0234 0300 0206 1207 1247 1242 0211 0218 1322 1337 0231 1235"],"9":["1221 0205 1241 1203 0225 0226 0228 1330 0213 0233 1316 0227 0201","1220 0205 1241 1203 0225 0206 0228 1330 0213 0233 1317 0227 0201","1220 0205 1241 1202 0225 0226 0228 1330 0213 0233 1317 0227 0201","1221 0205 1240 1203 0225 0226 0228 1330 0213 0233 1316 0227 0201","1220 0205 1240 1203 0225 0226 0228 1330 0213 0233 1317 0227 0201","1220 0205 1241 1202 0225 0206 0228 1330 0213 0233 1317 0227 0201","1220 0205 1241 1202 0225 0216 0228 1330 0213 0233 1317 0227 0201","1220 0205 1240 1202 0225 0216 0228 1330 0213 0233 1317 0227 0201","1220 0205 1241 1203 0225 0226 0228 1330 0213 0233 1317 0227 0201","1221 0205 1240 1202 0225 0226 0228 1330 0213 0233 1316 0227 0201","1221 0205 1241 1203 0225 0226 0228 1330 0213 0233 1317 0227 0201","1221 0205 1240 1203 0225 0226 0228 1330 0213 0233 1317 0227 0201","1224 1235 1344 0301 0216 1205 1307 0239 1222 0219 1302 0232 1247","1224 1235 1343 0301 0216 1205 1307 0239 1222 0219 1302 0232 1246","1224 1236 1343 0301 0216 1205 1307 0239 1222 0219 1302 0232 1246","1224 1236 1344 0301 0216 1205 1307 0239 1222 0219 1302 0232 1247","1225 0228 1248 0230 1316 0303 1345 1331 0219 1208 1214 0324","1225 0234 0310 0206 1208 1248 1241 0201 0218 1322 1337 0221 1235","1225 0234 0310 0206 1207 1248 1241 0201 0218 1322 1337 0221 1235","1225 0234 0300 0206 1207 1248 1240 0201 0218 1322 1337 0221 1235","1225 0234 0300 0206 1208 1248 1241 0201 0218 1322 1337 0221 1235","1225 0234 0300 0206 1207 1248 1241 0201 0218 1322 1337 0221 1235","1225 0234 0300 0206 1208 1248 1240 0201 0218 1322 1337 0221 1235","1225 0234 0300 0206 1207 1247 1241 0201 0218 1322 1337 0221 1235","1225 0234 0320 0206 1208 1247 1241 0201 0218 1322 1337 0221 1235","1225 0234 0300 0206 1208 1247 1240 0201 0218 1322 1337 0221 1235","1225 0234 0300 0206 1207 1247 1240 0201 0218 1322 1337 0221 1235","1225 0234 0320 0206 1207 1247 1241 0201 0218 1322 1337 0221 1235","1225 0234 0320 0206 1207 1248 1241 0201 0218 1322 1337 0221 1235"]};
/* v3.234 : départs FACILES pour Alix (2 ou 3 coups seulement, fabriqués hors jeu et vérifiés par le solveur) */
const MZ1_EASY={"2":["1223 0230 1313 0227 0311 1234","1221 0227 0207 1210 0206 1312 0231","1223 0322 0226 1215 0231 0202 1337 1317","1222 1331 0310 0239 0236 0203 0215","1222 0200 0215 0301 0231","1223 0220 0237 0203 0219 1238","1223 1244 0220 0301 1242 1237 0229 0202","1222 0225 0211 0207 0200","1222 0215 0201 1336 1245","1221 1316 0229 1313 0310","1223 0237 1341 0204 0218","1223 1243 0202 0311 1334 1205 0229 1313","1220 0208 0236 0225 0233 1202 1237","1223 1231 0220 1235 0216 0200 0238","1221 1307 1337 0226 1331","1220 0213 0234 1236 0201","1222 0216 1344 0239 1234 0320 0204 1212","1223 1335 1211 0322 0206 0219 0320","1222 0311 1301 0219 1238","1221 1330 0229 0237 0238 0202 1234 0300","1222 1216 0301 0229 0203","1221 0209 0224 1235 0238","1223 1233 0222 0226 1340","1220 0235 1313 1316 0219","1222 1240 1206 1236 0215","1223 0201 0238 0219 0312","1223 1336 1211 1313 0320 0218","1222 0204 0233 0201 0219","1222 0202 1317 1205 1340 0225 1233","1223 0209 0300 1343 1246 0226 0230 1241"],"3":["1220 1201 0227 1307 1247","1220 0223 1337 1217 0203 1248 0204 0219","1221 1303 0231 0227 0226","1222 1238 0227 0320 0214","1221 1331 1218 0216 1207 0224","1223 1206 1242 0202 0217 1230 1345 0209","1223 0215 1333 0209 1241 0207 0228","1221 0208 1340 0227 0224","1223 0229 0218 1331 1212","1221 1200 0229 1304 0208 0320 0226 0203","1223 0202 1336 0218 0233 0222 0215 1247","1222 1345 0218 1216 0224","1223 0211 0205 1337 1330 0219 0236 1208","1223 0204 0228 0226 0310 1202 1345 0207","1222 0228 1305 1302 0229","1222 0209 0228 0235 0216 1341","1221 1201 1316 1304 0223 1230 0215","1222 1232 0216 1305 1347 1313 1344","1222 0216 1240 1310 0224 0203 1242 1346","1221 1316 0213 1204 1241 0219 0236","1222 0210 0235 0227 0231 0233 0215","1221 1304 0203 1218 1345 1337 0225 1307","1221 0228 0210 0217 1313 1231","1222 0216 0227 0205 0321 0233","1220 0206 0218 0222 1307 0202 0231","1223 0216 0320 0219 1231","1221 0225 1305 1302 0216 0234 1217 1240","1223 1201 1248 0216 0219 0312 0311","1223 0229 0233 0215 1237","1221 0320 0224 0219 1248"]};
function mz1Choisir(k,easy){
  if(easy){const L=MZ1_EASY[Math.random()<.5?'2':'3'],str=L[Math.floor(Math.random()*L.length)],flip=Math.random()<.5;
    return str.split(' ').map((t,i)=>{const h=+t[0]===1,len=+t[1];let r=+t[2],c=+t[3];if(flip)r=h?MZ1.R-1-r:MZ1.R-r-len;const p=h?c:r;return{id:i,kind:i===0?'red':(len===2&&Math.random()<.4?'deer':'sled'),h,len,r,c,p,col:Math.floor(Math.random()*5)}})}
  const ds=Object.keys(MZ1_LIB).map(Number).sort((a,b)=>a-b),voulu=Math.min(ds[ds.length-1],Math.round(5+4*(k-1)*1.6)),d=ds.reduce((m,x)=>Math.abs(x-voulu)<Math.abs(m-voulu)?x:m,ds[0]),L=MZ1_LIB[d],str=L[Math.floor(Math.random()*L.length)],flip=Math.random()<.5;
  return str.split(' ').map((t,i)=>{const h=+t[0]===1,len=+t[1];let r=+t[2],c=+t[3];if(flip)r=h?MZ1.R-1-r:MZ1.R-r-len;const p=h?c:r;return{id:i,kind:i===0?'red':(len===2&&Math.random()<.4?'deer':'sled'),h,len,r,c,p,col:Math.floor(Math.random()*5)}});
}
function mz1New(easy){
  const k=easy?.6:(typeof MJK==='function'?MJK():1);let veh=null;try{veh=mz1Choisir(k,easy)}catch(e){}
  if(!veh){veh=[{id:0,kind:'red',h:true,len:2,r:MZ1.EX,c:1,p:1,col:0},{id:1,kind:'sled',h:false,len:3,r:1,c:3,p:1,col:1}]}   // secours : mini-puzzle fixe
  return{easy,D:easy?99999:120,notimer:!!easy,t:0,ev:[],done:0,veh,moves:0,sel:null,exit:null,msgT:0,N:veh.length};
}
function mz1Update(s,dt){
  if(s.done)return;
  if(s.rev){mz1RevMaj(s,dt);return}   // temps écoulé : on montre la solution
  if(s.exit){s.exit.t+=dt;const r=s.veh[0];r.p=s.exit.p0+s.exit.t*s.exit.t*7+s.exit.t*3;if(r.p>MZ1.C+1){s.done='win'}return}
  s.t+=dt;if(s.msgT>0)s.msgT-=dt;
  if(s.t>=s.D){s.t=s.D;mz1Revele(s)}
}
/* v3.196 : temps écoulé = la solution se joue toute seule, pièce par pièce, depuis la position où le joueur s'est arrêté
   (règle voulue par Mic pour TOUS les casse-têtes : à la fin du chrono sans victoire, on VOIT la solution) */
function mz1Revele(s){
  let sol=null;try{sol=mz1Bfs(s.veh,400000)}catch(e){}
  s.sel=null;s.rev={sol:sol||[],n:(sol||[]).length,k:0,t:-1.7,cur:null,out:null};
}
function mz1RevMaj(s,dt){
  const R=s.rev;R.t+=dt;
  if(R.out){R.out.t+=dt;const r=s.veh[0];r.p=R.out.p0+R.out.t*R.out.t*7+R.out.t*3;if(r.p>MZ1.C+1&&R.out.t>.4)s.done='temps';return}
  if(R.t<0)return;
  if(!R.cur){
    if(R.k>=R.n){const r=s.veh[0];if(r.c===MZ1.C-2){R.out={t:0,p0:r.p};s.sel=null}else s.done='temps';return}
    const m=R.sol[R.k],v=s.veh[m[0]];R.cur={v,q:m[1],p0:v.p};s.sel=v;R.t=0;
  }
  const c=R.cur,u=Math.max(0,Math.min(1,(R.t-.4)/.9)),e=u*u*(3-2*u);
  c.v.p=c.p0+(c.q-c.p0)*e;
  if(u>=1){const v=c.v;v.p=c.q;if(v.h)v.c=c.q;else v.r=c.q;s.ev.push({k:'pose'});s.sel=null;R.cur=null;R.k++;R.t=-.3}
}
/* le joueur lâche un véhicule : il se cale sur la case la plus proche */
function mz1Pose(s,v){
  const q=Math.round(v.p),ancien=v.h?v.c:v.r;v.p=q;
  if(q!==ancien){if(v.h)v.c=q;else v.r=q;s.moves++;s.ev.push({k:'pose'})}
  if(v.kind==='red'&&v.c===MZ1.C-2&&!s.exit){s.exit={t:0,p0:v.p};s.ev.push({k:'fin'});s.sel=null}
}
/* déplacement direct (utilisé par le robot de test) : le véhicule `i` va à la position `q` si le chemin est libre */
function mz1Deplace(s,i,q){const v=s.veh[i],g=mz1Range(s.veh,v);if(q<g.lo||q>g.hi)return false;v.p=q;mz1Pose(s,v);return true}
/* solveur : liste [[véhicule, position],…] ou null */
function mz1Solve(s,limite){return mz1Bfs(s.veh,limite||200000)}
/* ---- géométrie de l'écran : plateau recadré, à gauche de la colonne d'infos ---- */
function mz1Geo(W,H){
  const u=H/720,sc=Math.min(H/MZ1.SH,(W-250*u)/MZ1.SW),ox=Math.max(0,(W-250*u-MZ1.SW*sc)/2),oy=(H-MZ1.SH*sc)/2,cs=MZ1.CW*sc;
  return{u,sc,ox,oy,cs,x0:ox+(MZ1.IX-MZ1.SX)*sc,y0:oy+(MZ1.IY-MZ1.SY)*sc};
}
/* ---- gestes ---- */
function mz1Down(s,fx,fy,W,H){
  if(s.done||s.exit||s.rev)return;const G=mz1Geo(W,H),gx=(fx*W-G.x0)/G.cs,gy=(fy*H-G.y0)/G.cs;s.sel=null;
  for(const v of s.veh){const a=v.h?v.p:v.c,b=v.h?v.r:v.p,w=v.h?v.len:1,h=v.h?1:v.len;
    if(gx>=a-.08&&gx<=a+w+.08&&gy>=b-.08&&gy<=b+h+.08){s.sel=v;s.grab=(v.h?gx:gy)-v.p;s.rng=mz1Range(s.veh,v);return}}
}
function mz1Drag(s,fx,fy,W,H){
  const v=s.sel;if(!v||s.done||s.exit||s.rev)return;const G=mz1Geo(W,H),g=(v.h?(fx*W-G.x0):(fy*H-G.y0))/G.cs;
  v.p=Math.max(s.rng.lo,Math.min(s.rng.hi,g-s.grab));
}
function mz1Up(s){if(s.rev)return;const v=s.sel;s.sel=null;if(v&&!s.done)mz1Pose(s,v)}
/* ---- dessin ---- */
const MZ1_COL=[['#2e9b4a','#145a28'],['#2f7de0','#123e86'],['#f0b020','#8a5a00'],['#9a4bd0','#4a1c78'],['#e87a2a','#8a3a08']];
function mz1Traineau(g,L,w,col,rouge){
  // vue de dessus, l'avant est à droite ; (0,0) = coin haut gauche de la pièce
  g.fillStyle='rgba(0,0,0,.28)';rrect(g,L*.08+w*.06,w*.26+w*.1,L*.86,w*.5,w*.14);g.fill();
  g.strokeStyle='#3a3a44';g.lineCap='round';g.lineWidth=w*.085;
  for(const y of[w*.16,w*.84]){g.beginPath();g.moveTo(L*.05,y);g.lineTo(L*.9,y);g.quadraticCurveTo(L*.99,y,L*.97,y+(y<w/2?w*.1:-w*.1));g.stroke()}
  g.strokeStyle='#8f949f';g.lineWidth=w*.03;for(const y of[w*.15,w*.83]){g.beginPath();g.moveTo(L*.07,y);g.lineTo(L*.88,y);g.stroke()}
  g.strokeStyle='#5a3a1a';g.lineWidth=w*.05;for(const y of[w*.16,w*.84])for(const x of[.25,.6]){g.beginPath();g.moveTo(L*x,y);g.lineTo(L*x,w*(y<w/2?.3:.7));g.stroke()}
  const gr=g.createLinearGradient(0,w*.24,0,w*.76);gr.addColorStop(0,col[0]);gr.addColorStop(1,col[1]);
  g.fillStyle=gr;rrect(g,L*.1,w*.24,L*.82,w*.52,w*.2);g.fill();
  g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=w*.04;rrect(g,L*.1+w*.03,w*.24+w*.03,L*.82-w*.06,w*.52-w*.06,w*.17);g.stroke();
  g.strokeStyle=rouge?'#ffd24a':'rgba(255,255,255,.35)';g.lineWidth=w*.035;rrect(g,L*.1,w*.24,L*.82,w*.52,w*.2);g.stroke();
  if(rouge){   // le Père Noël, vu de dessus
    g.fillStyle='#7a4a22';g.beginPath();g.ellipse(L*.26,w*.5,L*.11,w*.17,0,0,7);g.fill();   // le sac de cadeaux
    g.fillStyle='#c01818';g.beginPath();g.ellipse(L*.58,w*.5,L*.12,w*.23,0,0,7);g.fill();    // épaules
    g.fillStyle='#f2c7a0';g.beginPath();g.arc(L*.66,w*.5,w*.12,0,7);g.fill();                // visage
    g.fillStyle='#e22';g.beginPath();g.arc(L*.62,w*.5,w*.15,0,7);g.fill();                   // bonnet
    g.fillStyle='#fff';g.beginPath();g.arc(L*.54,w*.5,w*.07,0,7);g.fill();                   // pompon
    g.strokeStyle='#fff';g.lineWidth=w*.05;g.beginPath();g.arc(L*.66,w*.5,w*.14,-1.3,1.3);g.stroke();
  }else{   // sacs et cadeaux
    g.fillStyle='rgba(255,255,255,.9)';rrect(g,L*.2,w*.36,w*.28,w*.28,w*.05);g.fill();g.fillStyle='#d62828';g.fillRect(L*.2+w*.12,w*.36,w*.04,w*.28);g.fillRect(L*.2,w*.48,w*.28,w*.04);
    g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(L*.66,w*.5,L*.12,w*.15,0,0,7);g.fill();
  }
}
function mz1Rennes(g,L,w,n){
  for(let i=0;i<n;i++){const cx=(i+.5)*(L/n),k=w;
    g.fillStyle='rgba(0,0,0,.26)';g.beginPath();g.ellipse(cx+k*.05,w*.58,k*.34,k*.2,0,0,7);g.fill();
    g.strokeStyle='#6a4326';g.lineWidth=k*.07;g.lineCap='round';for(const y of[.3,.7])for(const x of[-.2,.2]){g.beginPath();g.moveTo(cx+k*x,w*y);g.lineTo(cx+k*x,w*y+(y<.5?-k*.05:k*.05));g.stroke()}
    g.fillStyle='#9a6a3e';g.beginPath();g.ellipse(cx-k*.02,w*.5,k*.32,k*.2,0,0,7);g.fill();
    g.fillStyle='#c79a6a';g.beginPath();g.ellipse(cx-k*.06,w*.5,k*.2,k*.1,0,0,7);g.fill();
    g.fillStyle='#9a6a3e';g.beginPath();g.ellipse(cx+k*.3,w*.5,k*.13,k*.1,0,0,7);g.fill();
    g.fillStyle=i===0?'#e22':'#2a1a10';g.beginPath();g.arc(cx+k*.41,w*.5,k*.045,0,7);g.fill();
    g.strokeStyle='#d8c8a0';g.lineWidth=k*.035;for(const s of[-1,1]){g.beginPath();g.moveTo(cx+k*.27,w*.5+s*k*.07);g.lineTo(cx+k*.2,w*.5+s*k*.22);g.moveTo(cx+k*.22,w*.5+s*k*.15);g.lineTo(cx+k*.32,w*.5+s*k*.22);g.moveTo(cx+k*.22,w*.5+s*k*.15);g.lineTo(cx+k*.12,w*.5+s*k*.21);g.stroke()}
    g.fillStyle='#fff';g.beginPath();g.arc(cx-k*.34,w*.5,k*.05,0,7);g.fill();
  }
}
function mz1Fond(s,g,W,H){
  const G=mz1Geo(W,H);
  if(!s.bgc||s.bgc.w!==W||s.bgc.h!==H){
    const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d'),im=MJ.img.c1_plateau;let col='#a39e96';
    try{if(im&&im.naturalWidth){const t=document.createElement('canvas');t.width=8;t.height=8;const tc=t.getContext('2d');tc.drawImage(im,0,0,40,40,0,0,8,8);const d=tc.getImageData(0,0,8,8).data;let r=0,gg=0,b=0;for(let i=0;i<d.length;i+=4){r+=d[i];gg+=d[i+1];b+=d[i+2]}const n=d.length/4;col='rgb('+Math.round(r/n)+','+Math.round(gg/n)+','+Math.round(b/n)+')'}}catch(e){}
    c.fillStyle=col;c.fillRect(0,0,W,H);
    if(im&&im.naturalWidth)c.drawImage(im,MZ1.SX,MZ1.SY,MZ1.SW,MZ1.SH,G.ox,G.oy,MZ1.SW*G.sc,MZ1.SH*G.sc);
    else{c.fillStyle='#e8c48a';c.fillRect(G.x0,G.y0,G.cs*MZ1.C,G.cs*MZ1.R)}
    s.bgc={w:W,h:H,cv};
  }
  g.drawImage(s.bgc.cv,0,0);
}
function mz1Draw(g,s,W,H,tm){
  mz1Fond(s,g,W,H);const G=mz1Geo(W,H),cs=G.cs;
  // flèches qui pulsent vers la sortie
  const ex=G.x0+MZ1.C*cs,ey=G.y0+(MZ1.EX+.5)*cs;g.save();g.globalAlpha=.55+.4*Math.sin(tm*5);g.fillStyle='#ffe28a';g.strokeStyle='#8a5a00';g.lineWidth=3;
  for(let i=0;i<2;i++){const x=ex-cs*.55+i*cs*.28+Math.sin(tm*5)*4;g.beginPath();g.moveTo(x,ey-cs*.2);g.lineTo(x+cs*.2,ey);g.lineTo(x,ey+cs*.2);g.closePath();g.fill();g.stroke()}g.restore();
  const ordre=s.veh.slice().sort((a,b)=>(a===s.sel)-(b===s.sel));
  for(const v of ordre){
    const x=G.x0+(v.h?v.p:v.c)*cs,y=G.y0+(v.h?v.r:v.p)*cs,L=v.len*cs,w=cs,sel=v===s.sel;
    g.save();g.translate(x,y);
    if(!v.h){g.translate(w,0);g.rotate(Math.PI/2)}
    if(sel){g.translate(L/2,w/2);g.scale(1.04,1.06);g.translate(-L/2,-w/2);g.shadowColor='rgba(255,230,120,.9)';g.shadowBlur=18*G.sc}
    g.translate(w*.04,w*.04);g.scale((L-w*.08)/L,(w-w*.08)/w);
    if(v.kind==='deer')mz1Rennes(g,L,w,v.len);else mz1Traineau(g,L,w,v.kind==='red'?['#e53030','#8a1010']:MZ1_COL[v.col%5],v.kind==='red');
    g.restore();
  }
}
function mz1Hud(g,s,W,H,me,tm){
  const u=H/720;mjHudNom(g,PLAYERS[me],W,H);
  mjHudPastille(g,W,H,310*u,s.rev?'Solution : '+Math.min(s.rev.k+(s.rev.cur?1:0),s.rev.n)+'/'+s.rev.n:'Coups : '+s.moves,null,'#fff');
  if(s.rev){const bx=(W-250*u)/2,by=H*.065;g.fillStyle='rgba(120,10,10,.85)';rrect(g,bx-250*u,by-26*u,500*u,52*u,26*u);g.fill();g.fillStyle='#fff';g.font=`bold ${26*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('⏱ Temps écoulé ! Voici la solution…',bx,by)}
  const c=mjCol(W,H);g.fillStyle='rgba(8,14,46,.65)';rrect(g,c.r-210*u,372*u,210*u,52*u,26*u);g.fill();
  g.fillStyle='#ffd24a';g.font=`bold ${26*u}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(s.rev?'Regarde bien !':'Sors le rouge ➜',c.r-105*u,399*u);
}
function mjCasse1(me){
  return mjRunner(me,{
    son:{pose:[['thud_snow',1.1,.5],['sleigh_bells',1.4,.25]],fin:[['sleigh_bells',1,.8],['hohoho',1,.7]]},
    nouveau:mz1New,maj:mz1Update,dessin:mz1Draw,hud:mz1Hud,tap:mz1Down,drag:mz1Drag,up:mz1Up,
    intro:['L\'embouteillage de traîneaux !','Fais glisser les traîneaux et les rennes avec le doigt','Libère le traîneau rouge : il doit sortir par le tapis !']
  });
}
