'use strict';
/* ---------- eventos ---------- */
let pick=null;
document.addEventListener('toggle',e=>{const d=e.target;if(d.matches&&d.matches('details.grp')){if(d.open)openG.add(d.dataset.g);else openG.delete(d.dataset.g)}},true);
document.addEventListener('click',async e=>{const t=e.target.closest('button,[data-sala],[data-go]');if(!t)return;const d=t.dataset;
  if(d.v){view=d.v;render();return}
  if(d.go){view=d.go;render();return}
  if(d.sala){cur=(S.base||[]).find(s=>s.k===d.sala);paso=1;f1q='todos';f2={cat:'',vista:'pend'};f4={g:'',sub:''};openG=new Set();view='visita';render();return}
  if(d.paso){paso=+d.paso;render();return}
  if(d.f1){f1q=d.f1;render(true);return}
  if(d.f2){f2.vista=d.f2;render(true);return}
  if(d.f4s!==undefined){f4.sub=d.f4s;render(true);return}
  if(d.pick){pick=d.pick;$('#fileIn').click();return}
  if(d.act==='scan'){abrirScan();return}
  if(d.act==='dlNF'){bajarNF();return}
  const v=cur&&visita(cur.k);
  if(d.hist!==undefined){histSel=d.hist||null;view='hist';render();return}
  if(d.histxls){const vv=ALLV.find(x=>x.id===d.histxls);if(vv)excel(vv,salaDe(vv.k));return}
  if(v&&v.fin&&(d.q!==undefined||d.sc||d.ex||d.of||d.cmp||d.cmpadd||d.cmpdel||d.foto||d.fix)){const b=document.createElement('div');b.className='toastc';b.textContent='🔒 Visita cerrada: inicia una nueva en el Cierre';document.body.appendChild(b);setTimeout(()=>b.remove(),2200);return}
  if(d.q!==undefined&&d.qv!==undefined){if(d.qv)v.q[d.q]={e:'ok'};else delete v.q[d.q];guardar('visits');render(true);return}
  if(d.sc){if(d.scv==='1'){if(!v.scan[d.sc]){v.scan[d.sc]=Date.now();bip('ok')}}else delete v.scan[d.sc];guardar('visits');if(d.keep){t.outerHTML='<span class="tag t-grn">✓ Encontrado</span>';return}render(true);return}
  if(d.ex){const o=v.exh[d.ex]||{};o.e=o.e===d.exv?undefined:d.exv;if(!o.e&&!o.f)delete v.exh[d.ex];else v.exh[d.ex]=o;v.exhMes[d.ex]=v.exh[d.ex];guardar('visits');render(true);return}
  if(d.of){const o=v.of[d.of]||{};o.e=o.e===d.ofv?undefined:d.ofv;if(!o.e&&!o.f)delete v.of[d.of];else v.of[d.of]=o;guardar('visits');render(true);return}
  if(d.cmp){const[c,f,dd]=d.cmp.split('|');v.comp=v.comp||{};const o=v.comp[c]=v.comp[c]||{n:0,c:0,det:[]};o[f]=Math.max(0,(o[f]||0)+(+dd));if(f==='c'&&o.c<(o.det||[]).length)o.c=o.det.length;guardar('visits');render(true);return}
  if(d.cmpadd){v.comp=v.comp||{};const o=v.comp[d.cmpadd]=v.comp[d.cmpadd]||{n:0,c:0,det:[]};o.det=o.det||[];o.det.push({emp:EMPS_COMP[0],tipo:TIPOS_COMP[0]});o.c=Math.max(o.c||0,o.det.length);guardar('visits');render(true);return}
  if(d.cmpdel){const[c,i]=d.cmpdel.split('|');const o=v.comp[c];if(o&&o.det){o.det.splice(+i,1)}guardar('visits');render(true);return}
  if(d.fix){editFix=d.fix;render(true);setTimeout(()=>{const i=$('#fixIn');if(i){i.focus();i.select()}},50);return}
  if(d.fixno){editFix=null;render(true);return}
  if(d.fixsave||d.fixdel){const x=(S.promo||[]).find(o=>o.id===(d.fixsave||d.fixdel));if(x){S.promoFix=S.promoFix||{};if(d.fixdel)delete S.promoFix[fixKey(x)];else{let val=($('#fixIn').value||'').trim();if(/^\d[\d.]*$/.test(val)){const mq=String(x.pr).match(/^\s*(\d+)\s*x/i);val=(mq?mq[1]+'x ':'')+'$'+Number(val.replace(/\./g,'')).toLocaleString('es-CL')}if(val&&val!==x.pr)S.promoFix[fixKey(x)]=val;else delete S.promoFix[fixKey(x)]}await guardar('promoFix')}editFix=null;render(true);return}
  if(d.foto){fotoDest={tipo:d.foto,id:d.id};$('#fotoIn').click();return}
  if(t.id==='btnCloseScan')cerrarScan();else if(t.id==='btnQ2')buscar($('#q2').value);else if(t.id==='btnVoz')voz();
  else if(t.id==='btnTorch'&&trk){torch=!torch;try{await trk.applyConstraints({advanced:[{torch}]})}catch(x){}}
  else if(t.id==='btnNuevaV'){V[cur.k]=nuevaVisita(cur.k);paso=1;render()}
  else if(t.id==='btnBak')respaldo();else if(t.id==='btnRest')$('#fileBak').click();
  else if(t.id==='btnCerrar'){if(v.fin)return;const p0=puntaje(cur,v);v.fin=new Date().toLocaleTimeString('es-CL',{hour:'2-digit',minute:'2-digit'});v.snap={total:p0.total,part:p0.part.map(x=>({n:x.n,w:x.w,v:x.v,a:x.a,b:x.b})),en:Date.now()};guardar('visits');render();window.scrollTo(0,0)}
  else if(t.id==='btnXls')excel();
  else if(t.id==='btnDia')$('#fileDia').click();
  else if(t.id==='btnBorrar'){if(!t.dataset.ok){t.dataset.ok='1';t.textContent='⚠ Toca de nuevo para confirmar';t.style.background='var(--red)';t.style.color='#fff';setTimeout(()=>{if(t.isConnected){delete t.dataset.ok;t.textContent='🗑 Borrar visita de esta sala';t.style.background='';t.style.color='var(--red)'}},4000);return}
    try{await DB.delVisit(v.id)}catch(x){}ALLV=ALLV.filter(x=>x.id!==v.id);delete V[cur.k];cur=null;paso=1;view='hoy';render()}
});
document.addEventListener('change',async e=>{const t=e.target,d=t.dataset;const v=cur&&visita(cur.k);if(v&&v.fin&&(d.qm||d.exm||d.cmpe||t.id==='fotoIn'||t.id==='band')){render(true);return}
  if(t.id==='supSel'){S.cfg.sup=t.value;guardar('cfg');render()}
  else if(t.id==='cat2'){f2.cat=t.value;if(t.value)openG.add(t.value);render(true)}
  else if(t.id==='f4g'){f4={g:t.value.replace(/ \(\d+\)$/,''),sub:''};render(true)}
  else if(t.id==='band'){v.band=t.value;f4={g:'',sub:''};guardar('visits');render(true)}
  else if(d.qm&&t.value){v.q[d.qm]={e:'no',m:t.value};guardar('visits');render(true)}
  else if(d.cmpe){const[c,i,f]=d.cmpe.split('|');const o=v.comp&&v.comp[c];if(o&&o.det&&o.det[+i]){o.det[+i][f]=t.value;guardar('visits')}}
  else if(d.exm){const o=v.exh[d.exm]||{};o.m=t.value;v.exh[d.exm]=o;v.exhMes[d.exm]=o;guardar('visits')}
  else if(t.id==='fotoIn'&&t.files[0]&&fotoDest){try{const f=await comprimir(t.files[0]);if(fotoDest.tipo==='cmp'){const[c,i]=fotoDest.id.split('|');const o=v.comp&&v.comp[c];if(o&&o.det&&o.det[+i])o.det[+i].f=f;await guardar('visits');render(true);t.value='';return}const box=fotoDest.tipo==='exh'?v.exh:v.of;const o=box[fotoDest.id]||{};o.f=f;box[fotoDest.id]=o;if(fotoDest.tipo==='exh')v.exhMes[fotoDest.id]=o;await guardar('visits');render(true)}catch(x){}t.value=''}
  else if(t.id==='fileBak'&&t.files[0]){await restaurar(t.files[0]);t.value=''}
  else if(t.id==='fileDia'&&t.files.length){await cargarDia(t.files);t.value=''}
  else if(t.id==='fileIn'&&t.files[0]){const m=$('#msgD');m.className='msg';m.textContent='Leyendo…';
    try{const wb=await leer(t.files[0]);if(pick==='mae'){const x=pMaestro(wb);if(!x)throw 'El maestro necesita las columnas SKU ANDINA, EAN y CATEGORIA.';S.mae=x}else if(pick==='base')S.base=pBase(wb);else if(pick==='stock'){S.stock=pStock(wb);S.stockF=t.files[0].name}else if(pick==='exh')S.exh=pExh(wb);else if(pick==='promo')S.promo=pPromo(wb);
      await guardar(pick);if(pick==='stock')await guardar('stockF');render();$('#msgD').textContent='✓ Cargado y guardado en este teléfono.'}
    catch(err){m.className='msg err';m.textContent=String(err.message||err)}t.value=''}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='q2')buscar(e.target.value);if(e.key==='Enter'&&e.target.dataset.sala)e.target.click()});
document.addEventListener('input',async e=>{if(e.target.id==='zoom'&&trk){try{await trk.applyConstraints({advanced:[{zoom:+e.target.value}]})}catch(x){}}});

/* ---------- respaldo ---------- */
async function respaldo(){const m=$('#msgB');try{const kv={};KV_KEYS.forEach(k=>{if(S[k]!=null)kv[k]=S[k]});const data={app:'sala360b',ver:APP_VER,fecha:new Date().toISOString(),kv,visits:ALLV};
  const blob=new Blob([JSON.stringify(data)],{type:'application/json'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=`Sala360_respaldo_${hoyISO()}.json`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},1500);
  if(m){m.className='msg';m.textContent=`Respaldo descargado: ${ALLV.length} visitas, ${(blob.size/1048576).toFixed(1)} MB.`}}catch(e){if(m){m.className='msg err';m.textContent='No se pudo crear el respaldo.'}}}
let restPend=null;
async function restaurar(f){const m=$('#msgB');try{const d=JSON.parse(await f.text());if(d.app!=='sala360b'||!d.kv||!Array.isArray(d.visits))throw 'El archivo no es un respaldo de Sala 360.';
  if(!restPend||restPend!==f.name){restPend=f.name;m.className='msg err';m.innerHTML=`⚠ Vas a reemplazar todo lo de este teléfono por el respaldo del ${esc(new Date(d.fecha).toLocaleString('es-CL'))} (${d.visits.length} visitas). Elige el mismo archivo otra vez para confirmar.`;return}
  restPend=null;const kv={};KV_KEYS.forEach(k=>{kv[k]=d.kv[k]===undefined?undefined:d.kv[k]});await DB.putMany(kv,d.visits,true);
  KV_KEYS.forEach(k=>{S[k]=d.kv[k]??null});S.cfg=S.cfg||{sup:''};ALLV=d.visits;V={};cur=null;render();const m2=$('#msgB');if(m2){m2.className='msg';m2.textContent=`✓ Restaurado: ${d.visits.length} visitas.`}}
 catch(e){if(m){m.className='msg err';m.textContent=String(e.message||e)}}}
/* ---------- inicio y migración ---------- */
(async()=>{try{const mg=await DB.get('migrado');if(!mg){const old=await leerV1();if(old){const kv={};KV_KEYS.forEach(k=>{if(old[k]!=null)kv[k]=old[k]});const vs=[];
      Object.entries(old.visits||{}).forEach(([k,v])=>{if(!tieneDatos(v))return;const f=v.fecha||hoyISO(),hm=/^(\d{1,2}):(\d{2})/.exec(v.ini||'');const ts=new Date(f+'T'+(hm?hm[1].padStart(2,'0')+':'+hm[2]:'08:00')+':00').getTime()||Date.now();
        const sup=supN(((old.base||[]).find(s=>s.k===k)||{}).sup||'');vs.push(Object.assign({},JSON.parse(JSON.stringify(v)),{id:mkVisitId(k,f,sup,ts),k,sup,ts,migrada:true,comp:v.comp||{}}))});
      kv.migrado={fecha:new Date().toISOString(),visitas:vs.length,desde:'v1'};await DB.putMany(kv,vs,false)}else await DB.set('migrado',{fecha:new Date().toISOString(),visitas:0,desde:null})}}catch(e){console.error('migración',e)}
  for(const k of KV_KEYS.concat(['migrado'])){try{const x=await DB.get(k);if(x!=null)S[k]=x}catch(e){}}try{ALLV=await DB.allVisits()}catch(e){ALLV=[]}
  S.cfg=S.cfg||{sup:''};if(S.cfg.sup)S.cfg.sup=supN(S.cfg.sup);(S.base||[]).forEach(s=>{s.sup=supN(s.sup)});ALLV.forEach(v=>{v.sup=supN(v.sup)});
  const vv=$('.ver');if(vv)vv.textContent=APP_VER;
  if(!S.base||!S.stock)view='datos';render();
  if('serviceWorker' in navigator&&/^https?:/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(e=>console.warn('SW',e))})();
window.__s360={S,get V(){return V},get ALLV(){return ALLV},pBase,pStock,pExh,pPromo,render,set cur(x){cur=x},puntaje,setView:x=>{view=x},DB,visita,nuevaVisita,respaldo,mkVisitId};
