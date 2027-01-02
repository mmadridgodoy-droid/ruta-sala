'use strict';
/* ---------- utilidades ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const H=s=>String(s??'').trim().toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\s+/g,' ');
const N=v=>{if(typeof v==='number')return v;v=String(v??'').trim();if(!v||/^(nan|infinity|-)$/i.test(v))return null;if(v.includes(','))v=v.replace(/\./g,'').replace(',','.');const n=Number(v);return isFinite(n)?n:null};
const nz=s=>String(s??'').replace(/\D/g,'').replace(/^0+/,'');
const f1=n=>n==null?'–':(Math.round(n*10)/10).toLocaleString('es-CL');
const hoyISO=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const hoyCL=()=>new Date().toLocaleDateString('es-CL');
const CADMAP={'WALMART':'WM','ACUENTA':'WM','CENTRAL MAYORISTA':'WM','JUMBO':'CENCO','STA.ISABEL':'CENCO','EASY':'CENCO','TOTTUS':'TOTTUS','RENDIC HNOS. S.A.':'SMU','ALVI':'SMU','MAYORISTA 10':'SMU'};
const BANDMAP={'WALMART':'LIDER','ACUENTA':'ACUENTA','JUMBO':'JUMBO','STA.ISABEL':'SISA','TOTTUS':'TOTTUS','RENDIC HNOS. S.A.':'UNIMARC','ALVI':'ALVI','MAYORISTA 10':'M10'};
const CADNOM={WM:'Walmart',CENCO:'Cencosud',TOTTUS:'Tottus',SMU:'SMU'};

/* ---------- almacenamiento (IndexedDB v2 con historial) ---------- */
const APP_VER='Beta 2.4.3 · 02-01-2027';
const KV_KEYS=['base','stock','exh','promo','cfg','stockF','mae','sap','sapF','sapI','stockI','promoFix','enviadas','venta'];
const DB={db:null,open(){return this.db?Promise.resolve(this.db):new Promise((ok,ko)=>{try{const q=indexedDB.open('sala360b',1);
    q.onupgradeneeded=()=>{const d=q.result;if(!d.objectStoreNames.contains('kv'))d.createObjectStore('kv');if(!d.objectStoreNames.contains('visits')){const v=d.createObjectStore('visits',{keyPath:'id'});v.createIndex('k','k');v.createIndex('fecha','fecha')}};
    q.onsuccess=()=>{this.db=q.result;ok(this.db)};q.onerror=()=>ko(q.error)}catch(e){ko(e)}})},
  async tx(stores,mode,fn){const db=await this.open();return new Promise((ok,ko)=>{const t=db.transaction(stores,mode);let r;try{r=fn(t)}catch(e){t.abort();ko(e);return}t.oncomplete=()=>ok(r);t.onerror=()=>ko(t.error);t.onabort=()=>ko(t.error||new Error('abortado'))})},
  set(k,v){return this.tx('kv','readwrite',t=>t.objectStore('kv').put(v,k))},
  async get(k){const db=await this.open();return new Promise((ok,ko)=>{const q=db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>ko(q.error)})},
  putVisit(v){return this.tx('visits','readwrite',t=>t.objectStore('visits').put(v))},
  delVisit(id){return this.tx('visits','readwrite',t=>t.objectStore('visits').delete(id))},
  async allVisits(){const db=await this.open();return new Promise((ok,ko)=>{const q=db.transaction('visits').objectStore('visits').getAll();q.onsuccess=()=>ok(q.result||[]);q.onerror=()=>ko(q.error)})},
  /* escritura atómica de varias claves kv (y opcionalmente visitas) en una sola transacción */
  putMany(kv,visits,clearVisits){return this.tx(['kv','visits'],'readwrite',t=>{const K=t.objectStore('kv'),VS=t.objectStore('visits');if(clearVisits)VS.clear();Object.entries(kv||{}).forEach(([k,v])=>{if(v===undefined)K.delete(k);else K.put(v,k)});(visits||[]).forEach(v=>VS.put(v))})}};
/* lee la base de la v1.x (IndexedDB 'sala360') sin modificarla ni crearla */
function leerV1(){return new Promise(ok=>{try{let creada=false;const q=indexedDB.open('sala360');q.onupgradeneeded=()=>{creada=true;q.transaction.abort()};
  q.onerror=()=>ok(null);q.onsuccess=()=>{const d=q.result;if(creada||!d.objectStoreNames.contains('kv')){d.close();ok(null);return}const out={},st=d.transaction('kv').objectStore('kv'),r=st.openCursor();
    r.onsuccess=()=>{const c=r.result;if(c){out[c.key]=c.value;c.continue()}else{d.close();ok(out)}};r.onerror=()=>{d.close();ok(null)}}}catch(e){ok(null)}})}
/* supervisores: reemplazos vigentes */
const SUP_ALIAS={'WILLIAM MIRANDA':'LEANDRO LOPEZ'};
const supN=x=>{const h=H(x);return SUP_ALIAS[h]||String(x??'').trim()};
/* id de visita: cadena + local + fecha + supervisor + inicio */
const mkVisitId=(k,fecha,sup,ts)=>[k.split('|')[0],k.split('|')[1],fecha,H(sup).replace(/\s+/g,'_')||'SIN_SUP',ts].join('|');
let S={base:null,stock:null,exh:null,promo:null,cfg:{sup:''}},V={},ALLV=[],view='hoy',cur=null,paso=1,f2={cat:'',vista:'pend'},f1q='todos',histSel=null;
const tieneDatos=v=>v&&(v.ini||(v.exAd||[]).length||Object.keys(v.nss||{}).length||(v.acu||[]).length||(v.pre||[]).length||(v.bp||[]).length||Object.keys(v.q||{}).length||Object.keys(v.scan||{}).length||Object.keys(v.of||{}).length||Object.keys(v.comp||{}).length);
async function guardar(k){try{if(k==='visits'){for(const v of Object.values(V)){if(!tieneDatos(v))continue;v.upd=Date.now();await DB.putVisit(v);const i=ALLV.findIndex(x=>x.id===v.id);if(i>=0)ALLV[i]=v;else ALLV.push(v)}}else await DB.set(k,S[k])}catch(e){console.error(e)}}
