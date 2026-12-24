'use strict';
/* ---------- competencia ---------- */
const CATS_COMP=['COLAS','SABORES','AGUAS','JUGOS','ENERGÉTICAS','ISOTÓNICAS','CERVEZAS','VINOS','PISCO Y LICORES'];
const EMPS_COMP=['CCU','Pepsi (CCU)','Cachantun (CCU)','Watts','Concha y Toro','San Pedro','Santa Carolina','Kunstmann','Marca propia','Otra'];
const TIPOS_COMP=['Cabecera','Isla','Punta de góndola','Frío / refrigerador','Rack / exhibidor','Caja','Otra'];
function compRes(v){const c=v.comp||{};let n=0,k=0;const rows=CATS_COMP.map(cat=>{const o=c[cat]||{n:0,c:0,det:[]};n+=o.n||0;k+=o.c||0;const t=(o.n||0)+(o.c||0);return{cat,n:o.n||0,c:o.c||0,det:o.det||[],pc:t?(o.n||0)/t:null}});return{rows,n,c:k,pc:n+k?n/(n+k):null}}
const colC=pc=>pc==null?'var(--mut)':pc>=.5?'var(--green)':pc>=.35?'var(--amber)':'var(--red)';
const txtC=pc=>pc==null?'Sin datos':pc>=.5?'Ganamos':pc>=.35?'Parejo':'Perdemos';
function pComp(v,p){const R=compRes(v);
  return `<div class="card"><p class="eyebrow">Paso 5 · Competencia</p><h2>Exhibiciones: nosotros vs. competencia</h2>
   <div class="row" style="flex-wrap:nowrap;gap:14px;margin:6px 0 4px"><div class="cbig" style="color:${colC(R.pc)}">${R.pc==null?'–':Math.round(R.pc*100)+'%'}</div><div><b>${txtC(R.pc)}</b><div class="mut">Nuestras ${R.n} · Competencia ${R.c}</div><div class="mut" style="font-size:12px">% de las exhibiciones de la sala que son nuestras</div></div></div>
   <p class="mut" style="margin:6px 0 0">Cuenta con + y − cada exhibición por categoría. El detalle de la competencia (empresa, marca, tipo y foto) es opcional.</p></div>`+
  R.rows.map(r=>{const t=r.n+r.c;return `<div class="card cc"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b>${r.cat==='PISCO Y LICORES'?'PISCO · CAPEL vs competencia':esc(r.cat)}</b><span style="font-weight:900;color:${colC(r.pc)}">${r.pc==null?'':Math.round(r.pc*100)+'% · '+txtC(r.pc)}</span></div>
   ${t?`<div class="cbar"><i style="width:${r.n/t*100}%"></i></div>`:''}
   <div class="ccr"><span>🟢 ${r.cat==='PISCO Y LICORES'?'Capel':'Nuestras'}</span><button class="opt" data-cmp="${esc(r.cat)}|n|-1" aria-label="Restar">−</button><b>${r.n}</b><button class="opt" data-cmp="${esc(r.cat)}|n|1" aria-label="Sumar">+</button></div>
   <div class="ccr"><span>🔴 Competencia</span><button class="opt" data-cmp="${esc(r.cat)}|c|-1" aria-label="Restar">−</button><b>${r.c}</b><button class="opt" data-cmp="${esc(r.cat)}|c|1" aria-label="Sumar">+</button></div>
   ${r.det.map((d,i)=>`<div class="cdet"><select class="opt" data-cmpe="${esc(r.cat)}|${i}|emp">${EMPS_COMP.map(e=>`<option${d.emp===e?' selected':''}>${e}</option>`).join('')}</select><select class="opt" data-cmpe="${esc(r.cat)}|${i}|tipo">${TIPOS_COMP.map(e=>`<option${d.tipo===e?' selected':''}>${e}</option>`).join('')}</select><input type="text" class="opt" data-cmpe="${esc(r.cat)}|${i}|marca" value="${esc(d.marca||'')}" placeholder="Marca" style="width:auto;max-width:46%">${d.f?`<img class="thumb" src="${d.f}" alt="Foto">`:''}<button class="opt" data-foto="cmp" data-id="${esc(r.cat)}|${i}">📷</button><button class="opt" data-cmpdel="${esc(r.cat)}|${i}" aria-label="Quitar">✕</button></div>`).join('')}
   <button class="opt" data-cmpadd="${esc(r.cat)}" style="margin-top:6px">＋ Detalle de competencia</button></div>`}).join('')}
/* ---------- ofertas: año pasado y correcciones ---------- */
const ABRV=[[/\bCAB\.?\s*SAUV\.?\b/g,'CABERNET SAUVIGNON'],[/\bCAB\b\.?/g,'CABERNET'],[/\bSAUV\b\.?/g,'SAUVIGNON'],[/\bCS\b/g,'CABERNET SAUVIGNON'],[/\bSB\b/g,'SAUVIGNON BLANC'],[/\bCHARDONAY\b/g,'CHARDONNAY'],[/\bSYRA\b/g,'SYRAH'],[/\bCARM\b/g,'CARMENERE']];
const KEYW=new Set(['GRAN','GOLD','ZERO','CERO','LIGHT','SIN','RESERVA','PREMIUM','BRUT','EXTRA','DULCE','LATE','HARVEST','ROSE','BLANC','BLANCO','TINTO','SOUR','MANGO','MOSCATO','MERLOT','CARMENERE','CABERNET','SAUVIGNON','CHARDONNAY','SYRAH','CARIGNAN','MEZCLAS','MALBEC','PINOT','SABORES','COLAS','LATA','PET','VIDRIO','PACK','4PACK','MINI']);
function keyTok(t){let s=H(String(t).split('$')[0]).replace(/\b\d+\s*X\s*$/,'').replace(/(\d),(\d)/g,'$1.$2');ABRV.forEach(([a,b])=>{s=s.replace(a,b)});const tk=s.split(/[^A-Z0-9.]+/).filter(x=>x&&x!=='X');return{k:tk.join(' '),num:tk.filter(x=>/^\d/.test(x)).sort().join('|'),w:new Set(tk.filter(x=>!/^\d/.test(x)))}}
function matchPrev(t,L){const a=keyTok(t);let best=null,bs=0;for(const o of L){const b=o._k||(o._k=keyTok(o.t));if(b.k===a.k)return o;if(b.num!==a.num)continue;let bad=false;a.w.forEach(x=>{if(KEYW.has(x)&&!b.w.has(x))bad=true});b.w.forEach(x=>{if(KEYW.has(x)&&!a.w.has(x))bad=true});if(bad)continue;let i=0;a.w.forEach(x=>{if(b.w.has(x))i++});const sc=i/(a.w.size+b.w.size-i||1);if(sc>bs){bs=sc;best=o}}return bs>=.7?best:null}
const upr=pr=>{const s=String(pr||''),m=s.match(/(\d+)\s*x/i),q=m?+m[1]:1,n=+((s.split('$')[1]||'').replace(/[^\d]/g,''));return n?n/q:null};
const fixKey=x=>x.b+'|'+H(x.t);
const effPr=x=>(S.promoFix&&S.promoFix[fixKey(x)])||x.pr;
function varDe(x){const a=upr(effPr(x)),b=x.pa?upr(x.pa):null;return a&&b?(a-b)/b:null}
const fmtVar=r=>r==null?'':(r>0?'+':'')+(Math.round(r*1000)/10).toLocaleString('es-CL')+'%';
const colVar=r=>r==null?'var(--mut)':r<=0?'var(--green)':'var(--red)';
let editFix=null;

/* ---------- modelo de sala ---------- */
const SALAS_EXCL=new Set(['CENCO|1','CENCO|2','SMU|3045']);/* Easy IV Región y M10 Victoria */
const salas=()=>(S.base||[]).filter(s=>!SALAS_EXCL.has(s.k)&&(!S.cfg.sup||H(s.sup)===H(S.cfg.sup)));
const stockDe=k=>(S.stock||[]).filter(r=>r.k===k).map(r=>{if(typeof r.st==='number'&&r.st%1!==0){r.stRaw=r.st;r.st=Math.floor(r.st);r.dec=1}return r});
/* LINEAL / LÍNEA es góndola, no exhibición. Repara textos con tildes mal codificadas (Ã³, Âº). */
const CP1252={'€':128,'‚':130,'ƒ':131,'„':132,'…':133,'†':134,'‡':135,'ˆ':136,'‰':137,'Š':138,'‹':139,'Œ':140,'Ž':142,'‘':145,'’':146,'“':147,'”':148,'•':149,'–':150,'—':151,'˜':152,'™':153,'š':154,'›':155,'œ':156,'ž':158,'Ÿ':159};
const fixTxt=t=>{t=String(t||'');if(!/[ÃÂ]/.test(t))return t;const b=[];for(const ch of t){const c=ch.charCodeAt(0);if(c<256)b.push(c);else if(CP1252[ch]!==undefined)b.push(CP1252[ch]);else return t}try{return new TextDecoder('utf-8',{fatal:true}).decode(new Uint8Array(b))}catch(e){return t}};
const exhDe=k=>(S.exh||[]).filter(x=>x.k===k&&!/\bL[IÍ]NEA/i.test(H(x.tipo))).map(x=>{if(!x._fx){x.prod=fixTxt(x.prod);x.ubi=fixTxt(x.ubi);x.camp=fixTxt(x.camp);x.tipo=fixTxt(x.tipo);x._fx=1}return x});
const bandDe=s=>(V[s.k]&&V[s.k].band)||s.band;
const promoDe=s=>(S.promo||[]).filter(p=>p.b===bandDe(s));
const salaDe=k=>(S.base||[]).find(s=>s.k===k);
const supDe=k=>S.cfg.sup||supN((salaDe(k)||{}).sup)||'';
function nuevaVisita(k){const hoy=hoyISO(),sup=supDe(k),ts=Date.now(),mes=hoy.slice(0,7);
  const prev=ALLV.filter(x=>x.k===k).sort((a,b)=>b.ts-a.ts),pm=prev.find(x=>(x.fecha||'').slice(0,7)===mes);
  const exhMes=pm?JSON.parse(JSON.stringify(pm.exhMes||pm.exh||{})):{};
  return{id:mkVisitId(k,hoy,sup,ts),k,sup,fecha:hoy,ts,ini:null,fin:null,q:{},scan:{},exh:Object.assign({},exhMes),exhMes,of:{},comp:{},nss:{},acu:acuCarry(k),pre:[],bp:[],band:prev[0]&&prev[0].band}}
function visita(k){const hoy=hoyISO(),sup=supDe(k);let v=V[k];if(v&&v.fecha===hoy&&H(v.sup)===H(sup))return v;
  v=ALLV.filter(x=>x.k===k&&x.fecha===hoy&&H(x.sup)===H(sup)).sort((a,b)=>b.ts-a.ts)[0]||nuevaVisita(k);['comp','nss'].forEach(f=>{if(!v[f])v[f]={}});['acu','pre','bp'].forEach(f=>{if(!v[f])v[f]=[]});V[k]=v;return v}
const hora=x=>typeof x==='number'?new Date(x).toLocaleTimeString('es-CL',{hour:'2-digit',minute:'2-digit',second:'2-digit'}):String(x||'');
const tms=x=>typeof x==='number'?x:0;

/* empresas y categorías */
const EMP_ORD=['ANDINA','ABI','CAPEL','VSR'],EMP_N={ANDINA:'Andina',ABI:'ABI',CAPEL:'Capel',VSR:'VSR · Santa Rita'};
const RX_CAP=/PISCO|CAPEL|ALTO DEL CARMEN|\bADC\b|MISTRAL|BRUJAS|COCHIGUAZ|\bRON\b|MADDERO|PROLOGO|ARTESANOS|\bSOUR\b/;
const RX_ABI=/CERVEZA|\bCERV\b|BUDWEISER|STELLA|CORONA|BECKER|CUSQUE|CUZQ|QUILMES|MICHELOB|BALTICA|LEYENDAS|BRAHMA|PATAGONIA|TRAUCO|PINCOYA|GOOSE|MODELO ESPECIAL/;
const RX_VSR=/\bVINO|ESPUM|SANTA RITA|MEDALLA|\b120\b|AMARANTA|\bCARMEN\b|BODEGA UNO|HEROES|TERRA ANDINA|CASA REAL|SPRITZ|CABERNET|MERLOT|CARMENERE|SYRAH|\bBRUT\b|DEMISEC/;
function empTxt(t){t=H(t).replace(/POWERADE\s+SOUR/g,'POWERADE');if(RX_CAP.test(t))return 'CAPEL';if(RX_ABI.test(t))return 'ABI';if(RX_VSR.test(t))return 'VSR';return null}
function catTxt(t){t=H(t);
  if(/GUALLARAUCO|\bGLL\b|LIMONADA/.test(t))return['GUALLARAUCO',''];
  if(/MONSTER|ENERG|\bBURN\b/.test(t))return['ENERGÉTICOS',''];
  if(/POWERADE|FASTLYTE|ISOTON/.test(t))return['ISOTÓNICOS',''];
  if(/DEL VALLE|JUGO|NECTAR|FRUGO|\bADES\b|\bADV\b/.test(t))return['JUGOS',''];
  if(/BENEDICTINO|VITAL|AQUARIUS|VITAMINWATER|\bAGUA\b/.test(t))return['AGUAS',''];
  if(/SABOR|FANTA|SPRITE|INCA|NORDIC|SCHWEPPES|QUATRO|CANADA DRY|LIMON SODA|BILZ|\bPAP\b/.test(t)&&!/COLAS? Y SABOR/.test(t))return['SSD','SABORES'];
  if(/COLA|CCZZ|\bCCL\b|COCA|\bPET\b|LATA|\bRP\b/.test(t))return['SSD',/SABOR/.test(t)?'':'COLAS'];
  return['OTROS','']}
function gStock(r){if(!r._g){const c=H(r.c),s=H(r.s);let e='ANDINA',cat='',sub='';
  if(/^ABI$|CERVEZA/.test(c))e='ABI';else if(c==='CAPEL')e='CAPEL';else if(c==='VSR'||c==='SANTA RITA')e='VSR';
  else if(/^SSD|^COLAS$|^SABORES$/.test(c)){cat='SSD';sub=/SABOR/.test(c+' '+s)?'SABORES':/COLA/.test(c+' '+s)?'COLAS':''}
  else if(/^AD[EV]S?$|JUGO/.test(c))cat='JUGOS';else if(/ENERG/.test(c))cat='ENERGÉTICOS';else if(/ISOTON/.test(c))cat='ISOTÓNICOS';else if(!c||/SIN CATEG/.test(c))cat='OTROS';else cat=c;
  r._g={e,cat,sub}}return r._g}
const RX_AND=/POWERADE|DEL VALLE|NECTAR|COCA[ -]?COLA|FANTA|SPRITE|\bVITAL\b|BENEDICTINO|ISOTONIC|KAPO|AQUARIUS|MONSTER|\bADES\b|SCHWEPPES|NORDIC|\bBURN\b|FUZE|ANDINA/;
function gExh(x){if(!x._g){let e={'ANDINA':'ANDINA','ABI':'ABI','SANTA RITA':'VSR','VSR':'VSR','CAPEL':'CAPEL'}[H(x.prov)]||'ANDINA';const d=empTxt(x.prod||x.ubi);if(e==='ANDINA'&&d)e=d;if(e!=='ANDINA'&&RX_AND.test(H(x.prod+' '+x.ubi))&&!d)e='ANDINA';
  const[cat,sub]=e==='ANDINA'?catTxt(x.prod+' '+x.ubi):['',''];x._g={e,cat,sub}}return x._g}
function gProm(p){if(!p._g){const b=H(p.blk);let e={'CCH':'ABI','ABI':'ABI','SANTA RITA':'VSR','VSR':'VSR','CAPEL':'CAPEL','GUALLARAUCO':'ANDINA','ANDINA':'ANDINA'}[b]||empTxt(p.t)||'ANDINA';
  let[cat,sub]=e==='ANDINA'?(b==='GUALLARAUCO'?['GUALLARAUCO','']:catTxt(p.t)):['',''];p._g={e,cat,sub}}return p._g}
const gLab=g=>g.e==='ANDINA'?'ANDINA · '+(g.cat||'OTROS'):g.e;
const gOrd=l=>EMP_ORD.indexOf(l.split(' · ')[0])*1000+(/OTROS/.test(l)?999:0);
const sortG=(a,b)=>gOrd(a)-gOrd(b)||a.localeCompare(b);

function quiebres(k){return stockDe(k).filter(r=>r.e||r.sku).filter(r=>r.st!=null&&r.st<=0).map(r=>{const t=r.st<0?'N':r.tr>0?'T':'Q';return{...r,t,id:r.k+'|'+(r.e||r.sku)+'|'+t}})}
const TQ={N:{n:'Stock negativo',c:'t-red'},Q:{n:'Quiebre',c:'t-red'},T:{n:'Quiebre con tránsito',c:'t-blu'}};
function puntaje(s,vv){const v=vv||visita(s.k),q=quiebres(s.k),qG=q.filter(x=>qClase(v.q[x.id]).gest).length,qA=q.filter(x=>qClase(v.q[x.id]).acc).length;
  const all=stockDe(s.k).filter(r=>r.e),sk=all.filter(r=>r.st>0),sc=sk.filter(r=>v.scan[r.e]).length;
  const ex=exhDe(s.k),exOk=ex.reduce((a,x)=>a+({si:1,par:.5}[(v.exh[x.id]||{}).e]||0),0),exR=ex.filter(x=>v.exh[x.id]).length;
  const pr=promoDe(s),prA=pr.filter(p=>(v.of[p.id]||{}).e!=='na'),prOk=prA.filter(p=>(v.of[p.id]||{}).e==='ok').length,prR=pr.filter(p=>v.of[p.id]).length;
  const part=[{n:'Quiebres gestionados',w:25,v:q.length?qG/q.length:1,a:qG,b:q.length},{n:'Productos encontrados en góndola',w:25,v:sk.length?sc/sk.length:1,a:sc,b:sk.length},{n:'Exhibiciones implementadas',w:30,v:ex.length?exOk/ex.length:1,a:exOk,b:ex.length},{n:'Ofertas con cartel',w:20,v:prA.length?prOk/prA.length:1,a:prOk,b:prA.length}];
  return{total:Math.round(part.reduce((a,p)=>a+p.w*p.v,0)),part,prog:[q.length?qA/q.length:1,sk.length?sc/sk.length:0,Math.min(1,nssRes(v).cats/3),ex.length?exR/ex.length:1,(()=>{const c=v.comp||{};return CATS_COMP.filter(k=>c[k]&&(c[k].n||c[k].c)).length/CATS_COMP.length})(),pr.length?prR/pr.length:1,(v.acu||[]).length||(v.pre||[]).length||(v.bp||[]).length?1:0],qA,q,all,sk,sc,ex,pr}}
function desglose(v,p){const m={},G=g=>m[g]=m[g]||{g,gE:0,gT:0,qG:0,qT:0,eOk:0,eT:0,cOk:0,cT:0};
  p.sk.forEach(r=>{const d=G(gLab(gStock(r)));d.gT++;if(v.scan[r.e])d.gE++});
  p.q.forEach(x=>{const d=G(gLab(gStock(x)));d.qT++;if(qClase(v.q[x.id]).gest)d.qG++});
  p.ex.forEach(x=>{const d=G(gLab(gExh(x)));d.eT++;d.eOk+=({si:1,par:.5}[(v.exh[x.id]||{}).e]||0)});
  p.pr.forEach(x=>{const o=v.of[x.id]||{};if(o.e==='na')return;const d=G(gLab(gProm(x)));d.cT++;if(o.e==='ok')d.cOk++});
  return Object.values(m).sort((a,b)=>sortG(a.g,b.g))}
const colorP=p=>p>=85?'var(--green)':p>=65?'var(--amber)':'var(--red)';

/* ---------- sonido ---------- */
let actx=null;
function bip(t){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();
  const seq={ok:[[1800,.12]],dup:[[900,.1],[900,.1]],bad:[[350,.35]]}[t];let at=actx.currentTime;
  for(const[f,d] of seq){const o=actx.createOscillator(),g=actx.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.25,at);g.gain.exponentialRampToValueAtTime(.001,at+d);o.connect(g);g.connect(actx.destination);o.start(at);o.stop(at+d);at+=d+.06}}catch(e){}
  try{navigator.vibrate&&navigator.vibrate(t==='ok'?60:t==='dup'?[40,40,40]:[200])}catch(e){}}
