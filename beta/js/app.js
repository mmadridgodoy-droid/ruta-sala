'use strict';
/* ---------- eventos ---------- */
let pick=null;
document.addEventListener('toggle',e=>{const d=e.target;if(d.matches&&d.matches('details.grp')){if(d.open)openG.add(d.dataset.g);else openG.delete(d.dataset.g)}},true);
document.addEventListener('click',async e=>{const t=e.target.closest('button,[data-sala],[data-go],[data-hist]');if(!t)return;const d=t.dataset;
  if(d.v){view=d.v;if(d.v==='hist')histSel=null;render();return}
  if(d.go){view=d.go;render();return}
  if(d.vmes){fv.mes=d.vmes;render();return}
  if(d.vcat!==undefined){fv.cat=d.vcat;render(true);return}
  if(d.vcero){fv.cero=!fv.cero;render(true);return}
  if(t.id==='btnVX'){bajarVenta();return}
  if(t.id==='btnVI'||t.id==='btnVT'){t.disabled=true;try{await imagenVenta(t.id==='btnVT')}finally{t.disabled=false}return}
  if(d.sala){cur=(S.base||[]).find(s=>s.k===d.sala);paso=1;f1q='todos';f3='';f2={cat:'',vista:'pend'};f4={g:'',sub:''};openG=new Set();view='visita';render();return}
  if(d.paso){paso=+d.paso;render();return}
  if(d.f1){f1q=d.f1;render(true);return}
  if(d.f3!==undefined){f3=d.f3;render(true);return}
  if(d.f2){f2.vista=d.f2;render(true);return}
  if(d.f4s!==undefined){f4.sub=d.f4s;render(true);return}
  if(d.pick){pick=d.pick;$('#fileIn').click();return}
  if(d.act==='scan'){abrirScan();return}
  if(d.act==='dlNF'){bajarNF();return}
  const v=cur&&visita(cur.k);
  if(d.hist!==undefined){histSel=d.hist||null;view='hist';render();return}
  if(d.histxls){const vv=ALLV.find(x=>x.id===d.histxls);if(vv)excel(vv,salaDe(vv.k));return}
  if(d.histpdf){const vv=ALLV.find(x=>x.id===d.histpdf);if(vv)informe(vv,salaDe(vv.k));return}
  if(t.id==='btnPdf'){informe(v,cur);return}
  if(t.id==='btnEnv'||t.id==='btnEnvHoy'){t.disabled=true;await enviarVisitas(t.id==='btnEnvHoy'?'hoy':'pend');t.disabled=false;return}
  if(t.id==='btnPrt'){try{window.print()}catch(x){}return}
  if(t.id==='btnPrtX'){document.body.classList.remove('printing');return}
  if(v&&v.fin&&(d.q!==undefined||d.sc||d.ex||d.of||d.cmp||d.cmpadd||d.cmpdel||d.foto||d.fix||d.qe||d.nss||d.ace||d.acdel!==undefined||d.actpl||d.predel!==undefined||d.bpdel!==undefined||d.exadel!==undefined||['btnAcu','btnPre','btnBp','btnExAd'].includes(t.id))){const b=document.createElement('div');b.className='toastc';b.textContent='🔒 Visita cerrada: inicia una nueva en el Cierre';document.body.appendChild(b);setTimeout(()=>b.remove(),2200);return}
  if(d.qe){const i=d.qe.lastIndexOf('|');qSet(v,d.qe.slice(0,i),d.qe.slice(i+1));guardar('visits');render(true);return}
  if(d.nss){const[c,f,dd]=d.nss.split('|');const o=v.nss[c]=v.nss[c]||{n:0,t:0};o[f]=Math.max(0,(+o[f]||0)+(+dd));if(f==='n'&&o.n>o.t)o.t=o.n;guardar('visits');render(true);return}
  if(d.ace){const[i,k]=d.ace.split('|');if(v.acu[+i]){v.acu[+i].est=k;v.acu[+i].t=Date.now()}guardar('visits');render(true);return}
  if(d.acdel!==undefined){v.acu.splice(+d.acdel,1);guardar('visits');render(true);return}
  if(d.actpl||t.id==='btnAcu'){const tx=d.actpl||($('#acuIn').value||'').trim();if(!tx)return;v.acu.push({id:uid(),txt:tx,est:'ab',resp:'Jefe de sala',plazo:masDias(2),t:Date.now()});guardar('visits');render(true);return}
  if(t.id==='btnPre'){const pr=($('#preProd').value||'').trim();if(!pr)return;v.pre.push({prod:pr,visto:fmtPrecio($('#preVis').value),ok:fmtPrecio($('#preOk').value),mot:$('#preMot').value,t:Date.now()});guardar('visits');render(true);return}
  if(d.predel!==undefined){v.pre.splice(+d.predel,1);guardar('visits');render(true);return}
  if(t.id==='btnBp'){const tx=($('#bpIn').value||'').trim();if(!tx)return;v.bp.push({txt:tx,t:Date.now()});guardar('visits');render(true);return}
  if(d.bpdel!==undefined){v.bp.splice(+d.bpdel,1);guardar('visits');render(true);return}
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
  if(t.id==='btnExD'){bajarExhDia();return}
  if(t.id==='btnV2'){bajarVista2();return}
  if(t.id==='btnImg2'){t.disabled=true;try{await imagenVista2()}finally{t.disabled=false}return}
  if(t.id==='btnNoLee'){cerrarScan();setTimeout(()=>{const q=$('#q2');if(q){q.setAttribute('inputmode','numeric');q.value='';q.focus();q.scrollIntoView({block:'center'})}},120);return}
  if(d.sapon){S.cfg=S.cfg||{};S.cfg.sapOn=!S.cfg.sapOn;guardar('cfg');render(true);return}
  if(d.foto){fotoDest={tipo:d.foto,id:d.id};const fi=$('#fotoIn');if(d.gal)fi.removeAttribute('capture');else fi.setAttribute('capture','environment');fi.click();return}
  if(t.id==='btnExAd'){if(!v.exAd)v.exAd=[];const ubi=($('#exaUbi').value||'').trim();v.exAd.push({id:Date.now().toString(36),emp:$('#exaEmp').value,cat:$('#exaCat').value,tipo:$('#exaTipo').value,ubi,prod:($('#exaProd').value||'').trim(),t:Date.now()});guardar('visits');render(true);return}
  if(d.exadel!==undefined){(v.exAd||[]).splice(+d.exadel,1);guardar('visits');render(true);return}
  if(t.id==='btnCloseScan')cerrarScan();else if(t.id==='btnQ2')buscar($('#q2').value);else if(t.id==='btnVoz')voz();
  else if(t.id==='btnTorch'&&trk){torch=!torch;try{await trk.applyConstraints({advanced:[{torch}]})}catch(x){}}
  else if(t.id==='btnNuevaV'){V[cur.k]=nuevaVisita(cur.k);paso=1;render()}
  else if(t.id==='btnBak')respaldo();else if(t.id==='btnRest')$('#fileBak').click();
  else if(t.id==='btnCerrar'){if(v.fin)return;const p0=puntaje(cur,v);v.fin=new Date().toLocaleTimeString('es-CL',{hour:'2-digit',minute:'2-digit'});v.snap={nss:nssRes(v).pc,total:p0.total,part:p0.part.map(x=>({n:x.n,w:x.w,v:x.v,a:x.a,b:x.b})),en:Date.now()};guardar('visits');render();window.scrollTo(0,0)}
  else if(t.id==='btnXls')excel();
  else if(t.id==='btnDia')$('#fileDia').click();
  else if(t.id==='btnBorrar'){if(!t.dataset.ok){t.dataset.ok='1';t.textContent='⚠ Toca de nuevo para confirmar';t.style.background='var(--red)';t.style.color='#fff';setTimeout(()=>{if(t.isConnected){delete t.dataset.ok;t.textContent='🗑 Borrar visita de esta sala';t.style.background='';t.style.color='var(--red)'}},4000);return}
    try{await DB.delVisit(v.id)}catch(x){}ALLV=ALLV.filter(x=>x.id!==v.id);delete V[cur.k];cur=null;paso=1;view='hoy';render()}
});
document.addEventListener('change',async e=>{const t=e.target,d=t.dataset;if(t.id==='selVS'){fv.sala=t.value;render();return}const v=cur&&visita(cur.k);if(v&&v.fin&&(d.qm||d.exm||d.cmpe||d.qsel||d.qf||d.nssi||d.acf||t.id==='fotoIn'||t.id==='band')){render(true);return}
  if(t.id==='supSel'){S.cfg.sup=t.value;guardar('cfg');render()}
  else if(t.id==='cat2'){f2.cat=t.value;if(t.value)openG.add(t.value);render(true)}
  else if(t.id==='f4g'){f4={g:t.value.replace(/ \(\d+\)$/,''),sub:''};render(true)}
  else if(t.id==='band'){v.band=t.value;f4={g:'',sub:''};guardar('visits');render(true)}
  else if(d.qsel!==undefined&&t.value){qSet(v,d.qsel,t.value);guardar('visits');render(true)}
  else if(d.qf){const i=d.qf.lastIndexOf('|'),id=d.qf.slice(0,i),f=d.qf.slice(i+1),o=qNorm(v.q[id]);if(o){o[f]=t.value;if(f!=='com')o._auto=false;v.q[id]=o;guardar('visits')}}
  else if(d.nssi){const[c,f]=d.nssi.split('|');const o=v.nss[c]=v.nss[c]||{n:0,t:0};o[f]=Math.max(0,Math.round(+t.value||0));guardar('visits');render(true)}
  else if(d.acf){const[i,f]=d.acf.split('|');if(v.acu[+i]){v.acu[+i][f]=t.value;guardar('visits')}}
  else if(d.qm&&t.value){v.q[d.qm]={e:'no',m:t.value};guardar('visits');render(true)}
  else if(d.cmpe){const[c,i,f]=d.cmpe.split('|');const o=v.comp&&v.comp[c];if(o&&o.det&&o.det[+i]){o.det[+i][f]=t.value;guardar('visits')}}
  else if(d.exm){const o=v.exh[d.exm]||{};o.m=t.value;v.exh[d.exm]=o;v.exhMes[d.exm]=o;guardar('visits')}
  else if(t.id==='fotoIn'&&t.files[0]&&fotoDest){try{const f=await comprimir(t.files[0]);if(fotoDest.tipo==='q'){const o=qNorm(v.q[fotoDest.id]);if(o){o.f=f;v.q[fotoDest.id]=o}await guardar('visits');render(true);t.value='';return}if(fotoDest.tipo==='bp'){if(v.bp[+fotoDest.id])v.bp[+fotoDest.id].f=f;await guardar('visits');render(true);t.value='';return}if(fotoDest.tipo==='exad'){const x=(v.exAd||[])[+fotoDest.id];if(x)x.f=f;await guardar('visits');render(true);t.value='';return}if(fotoDest.tipo==='cmp'){const[c,i]=fotoDest.id.split('|');const o=v.comp&&v.comp[c];if(o&&o.det&&o.det[+i])o.det[+i].f=f;await guardar('visits');render(true);t.value='';return}const box=fotoDest.tipo==='exh'?v.exh:v.of;const o=box[fotoDest.id]||{};o.f=f;box[fotoDest.id]=o;if(fotoDest.tipo==='exh')v.exhMes[fotoDest.id]=o;await guardar('visits');render(true)}catch(x){}t.value=''}
  else if(t.id==='fileBak'&&t.files[0]){await restaurar(t.files[0]);t.value=''}
  else if(t.id==='fileDia'&&t.files.length){await cargarDia(t.files);t.value=''}
  else if(t.id==='fileIn'&&t.files[0]){const m=$('#msgD');m.className='msg';m.textContent='Leyendo…';
    try{const wb=await leer(t.files[0]);if(pick==='mae'){const x=pMaestro(wb);if(!x)throw 'El maestro necesita las columnas SKU ANDINA, EAN y CATEGORIA.';S.mae=x}else if(pick==='base')S.base=pBase(wb);else if(pick==='stock'){const dd=dedup(pStock(wb)),fn=t.files[0].name,fI=fechaArch(fn,t.files[0].lastModified);S.stock=dd.rows;S.stockF=fn;S.stockI={};['WM','CENCO','SMU','TOTTUS'].forEach(c=>{const rs=dd.rows.filter(r=>r.k.startsWith(c+'|'));if(rs.length)S.stockI[c]={f:fn,fISO:fI,fecha:hoyCL(),n:rs.length,salas:new Set(rs.map(r=>r.k)).size,sinE:rs.filter(r=>!r.e).length,dup:0}})}else if(pick==='exh')S.exh=pExh(wb);else if(pick==='promo')S.promo=pPromo(wb);
      await guardar(pick);if(pick==='stock'){await guardar('stockF');await guardar('stockI')}render();$('#msgD').textContent='✓ Cargado y guardado en este teléfono.'}
    catch(err){m.className='msg err';m.textContent=String(err.message||err)}t.value=''}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='q2')buscar(e.target.value);if(e.key==='Enter'&&(e.target.dataset.sala||e.target.dataset.hist))e.target.click()});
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
/* Volver donde estaba: guarda pantalla, sala, paso, filtro y posición al salir de la app */
function guardarPos(){try{localStorage.setItem('s360pos',JSON.stringify({view,k:cur&&cur.k,paso,f3:typeof f3!=='undefined'?f3:'',y:Math.round(window.scrollY||0),t:Date.now(),d:hoyISO()}))}catch(e){}}
function volverPos(){try{const o=JSON.parse(localStorage.getItem('s360pos')||'null');if(!o||o.d!==hoyISO()||Date.now()-o.t>8*3600e3)return false;
  if(o.k){const s=(S.base||[]).find(x=>x.k===o.k);if(!s)return false;cur=s}if(o.view==='visita'&&!cur)return false;view=o.view||'hoy';paso=o.paso||1;if(typeof f3!=='undefined')f3=o.f3||'';render();setTimeout(()=>window.scrollTo(0,o.y||0),60);return true}catch(e){return false}}
/* Ahorro de batería: al salir de la app se apaga la cámara y se guarda dónde estabas */
document.addEventListener('visibilitychange',()=>{if(document.hidden){guardarPos();try{if(typeof stream!=='undefined'&&stream)cerrarScan()}catch(e){}}});
window.addEventListener('pagehide',guardarPos);
(async()=>{try{const mg=await DB.get('migrado');if(!mg){const old=await leerV1();if(old){const kv={};KV_KEYS.forEach(k=>{if(old[k]!=null)kv[k]=old[k]});const vs=[];
      Object.entries(old.visits||{}).forEach(([k,v])=>{if(!tieneDatos(v))return;const f=v.fecha||hoyISO(),hm=/^(\d{1,2}):(\d{2})/.exec(v.ini||'');const ts=new Date(f+'T'+(hm?hm[1].padStart(2,'0')+':'+hm[2]:'08:00')+':00').getTime()||Date.now();
        const sup=supN(((old.base||[]).find(s=>s.k===k)||{}).sup||'');vs.push(Object.assign({},JSON.parse(JSON.stringify(v)),{id:mkVisitId(k,f,sup,ts),k,sup,ts,migrada:true,comp:v.comp||{}}))});
      kv.migrado={fecha:new Date().toISOString(),visitas:vs.length,desde:'v1'};await DB.putMany(kv,vs,false)}else await DB.set('migrado',{fecha:new Date().toISOString(),visitas:0,desde:null})}}catch(e){console.error('migración',e)}
  for(const k of KV_KEYS.concat(['migrado'])){try{const x=await DB.get(k);if(x!=null)S[k]=x}catch(e){}}try{ALLV=await DB.allVisits()}catch(e){ALLV=[]}
  S.cfg=S.cfg||{sup:''};if(S.cfg.sup)S.cfg.sup=supN(S.cfg.sup);(S.base||[]).forEach(s=>{s.sup=supN(s.sup)});ALLV.forEach(v=>{v.sup=supN(v.sup)});
  const vv=$('.ver');if(vv)vv.textContent=APP_VER;
  if(!S.base||!S.stock){view='datos';render()}else if(!volverPos())render();
  if('serviceWorker' in navigator&&/^https?:/.test(location.protocol)){const had=!!navigator.serviceWorker.controller;let rl=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!rl){rl=true;setTimeout(()=>location.reload(),600)}});navigator.serviceWorker.register('sw.js').then(r=>r.update()).catch(e=>console.warn('SW',e))}})();
window.__s360={filasEnvio,pendientesEnvio,calidad,nssRes,qClase,fechaArch,informe:(...a)=>informe(...a),S,get V(){return V},get ALLV(){return ALLV},pBase,pStock,pExh,pPromo,render,set cur(x){cur=x},puntaje,setView:x=>{view=x},DB,visita,nuevaVisita,respaldo,mkVisitId};
