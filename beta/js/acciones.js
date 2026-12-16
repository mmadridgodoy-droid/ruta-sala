'use strict';
/* ---------- Fase 3: flujo de acción de quiebres ---------- */
const QEST=[['sr','Sin revisar'],['sv','Stock validado'],['rp','Reposición solicitada'],['aj','Ajuste / acoteo solicitado'],['th','Tránsito hoy'],['tm','Tránsito mañana'],['tp','Tránsito posterior'],['pd','Pedido solicitado'],['ec','Escalado a comprador'],['rs','Resuelto'],['nr','No resuelto']];
const QN=Object.fromEntries(QEST);
const RESP=['Jefe de sala','Reponedor','Comprador cadena','Andina preventa','Andina transporte','Supervisor','Otro'];
const QDEF={sv:['Supervisor',0],rp:['Reponedor',0],aj:['Jefe de sala',0],th:['Andina transporte',0],tm:['Andina transporte',1],tp:['Andina transporte',3],pd:['Andina preventa',1],ec:['Comprador cadena',2]};
const GEST=new Set(['rp','aj','th','tm','tp','pd','ec','rs']);
const masDias=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
/* compatibilidad con visitas antiguas: {e:'ok'} y {e:'no',m} */
function qNorm(d){if(!d)return null;if(d.est)return d;if(d.e==='ok')return{est:'rp',resp:'Reponedor'};if(d.e==='no')return{est:'nr',com:d.m||''};return null}
function qClase(d){d=qNorm(d);if(!d||d.est==='sr')return{acc:false,gest:false,res:false};return{acc:true,gest:GEST.has(d.est),res:d.est==='rs'}}
function qSet(v,id,est){const o=qNorm(v.q[id])||{};if(est==='sr'){delete v.q[id];return}const df=QDEF[est];o.est=est;o.t=Date.now();if(df){if(!o.resp||o._auto)o.resp=df[0];if(!o.plazo||o._auto)o.plazo=masDias(df[1]);o._auto=true}v.q[id]=o}
function qSug(x){const sp=x.ped&&(x.ped.t==='sp'||x.ped.t==='rj');return x.t==='N'?['aj','sv']:x.t==='T'?['th','tm']:sp?['pd','rp']:['rp','pd']}
function visitaPrev(v){return ALLV.filter(x=>x.k===v.k&&x.id!==v.id&&(x.ts||0)<(v.ts||0)).sort((a,b)=>b.ts-a.ts)[0]||null}
function repite(v,x){const pv=visitaPrev(v);if(!pv)return null;const key=x.k+'|'+(x.e||x.sku);for(const[id,d]of Object.entries(pv.q||{})){if(id.startsWith(key+'|')){const c=qClase(d);if(!c.res)return pv.fecha}}return null}
function resumenQ(v,q){let acc=0,gest=0,res=0;q.forEach(x=>{const c=qClase(v.q[x.id]);if(c.acc)acc++;if(c.gest)gest++;if(c.res)res++});return{n:q.length,acc,gest,res}}
function qFila(x,v,ro){const d=qNorm(v.q[x.id]),c=qClase(d),rp=repite(v,x),dis=ro?' disabled':'';
  return `<div class="it${c.res?' done':''}"><div><span class="tag ${TQ[x.t].c}">${TQ[x.t].n}</span> <span class="mut">${esc(gLab(gStock(x)))}</span>${rp?` <span class="tag t-amb">🔁 Repite desde ${esc(fechaCL(rp).slice(0,5))}</span>`:''}${x.ped?`<br><span class="tag ${x.ped.c}" style="margin-top:4px">${esc(x.ped.n)}</span>`:''}<br><b>${esc(x.d)}</b><div class="m">EAN ${esc(x.e)}</div></div>
   <div class="num"><div class="sv"><span>Stock</span><b>${f1(x.st)}</b></div><div class="sv"><span>Tránsito</span><b>${f1(x.tr||0)}</b></div></div>
   <div class="acts">${d?`<span class="tag ${c.res?'t-grn':c.gest?'t-blu':d.est==='nr'?'t-red':'t-amb'}" style="font-size:12.5px;padding:5px 10px">${c.res?'✓ ':''}${esc(QN[d.est])}</span>`:qSug(x).concat('rs').map(k=>`<button class="opt${k==='rs'?'':' s-sug'}" data-qe="${esc(x.id)}|${k}"${dis}>${k==='rs'?'✓ Resuelto':esc(QN[k])}</button>`).join('')}
    <select class="opt" data-qsel="${esc(x.id)}" style="width:auto;max-width:100%"${dis}><option value="">${d?'Cambiar estado…':'Otro estado…'}</option>${QEST.map(([k,n])=>`<option value="${k}"${d&&d.est===k?' selected':''}>${n}</option>`).join('')}</select></div>
   ${d?`<div class="qdet"><label>👤<select data-qf="${esc(x.id)}|resp"${dis}><option value="">Responsable…</option>${RESP.map(r=>`<option${d.resp===r?' selected':''}>${r}</option>`).join('')}</select></label>
     <label>📅<input type="date" data-qf="${esc(x.id)}|plazo" value="${esc(d.plazo||'')}"${dis}></label>
     <input type="text" data-qf="${esc(x.id)}|com" value="${esc(d.com||'')}" placeholder="Comentario (opcional)"${dis}>
     ${d.f?`<img class="thumb" src="${d.f}" alt="Foto">`:''}${ro?'':`<button class="opt" data-foto="q" data-id="${esc(x.id)}">📷${d.f?'':' Foto'}</button>`}</div>`:''}</div>`}

/* ---------- Fase 3: NSS (caras nuestras / caras totales) ---------- */
const CATS_NSS=['COLAS','SABORES','AGUAS','JUGOS','ENERGÉTICAS','ISOTÓNICAS','CERVEZAS','VINOS','PISCO Y LICORES'];
function nssRes(v){const o=(v&&v.nss)||{};let n=0,t=0,err=0;const rows=CATS_NSS.map(cat=>{const r=o[cat]||{},a=+r.n||0,b=+r.t||0,bad=a>b&&b>0||(a>0&&!b);if(bad)err++;if(b&&!bad){n+=a;t+=b}return{cat,n:a,t:b,bad,pc:b&&!bad?a/b:null}});return{rows,n,t,err,pc:t?n/t:null,cats:rows.filter(r=>r.pc!=null).length}}
function nssPrev(v){const pv=ALLV.filter(x=>x.k===v.k&&x.id!==v.id&&(x.ts||0)<(v.ts||0)&&nssRes(x).pc!=null).sort((a,b)=>b.ts-a.ts)[0];return pv?{pc:nssRes(pv).pc,fecha:pv.fecha,R:nssRes(pv)}:null}
const colN=pc=>pc==null?'var(--mut)':pc>=.5?'var(--green)':pc>=.35?'var(--amber)':'var(--red)';
const pp=d=>d==null?'':(d>=0?'▲ +':'▼ ')+Math.round(d*100)+' pp';
function pNSS(v,p,ro){const R=nssRes(v),P=nssPrev(v),dis=ro?' disabled':'';
  return `<div class="card"><p class="eyebrow">Paso 3 · NSS</p><h2>Participación de caras en góndola</h2>
   <div class="row" style="flex-wrap:nowrap;gap:14px;margin:6px 0 4px"><div class="cbig" style="color:${colN(R.pc)}">${R.pc==null?'–':Math.round(R.pc*100)+'%'}</div><div><b>NSS de la sala</b><div class="mut">${R.n} caras nuestras de ${R.t} totales</div>${P&&R.pc!=null?`<div class="mut" style="font-weight:800;color:${R.pc-P.pc>=0?'var(--green)':'var(--red)'}">${pp(R.pc-P.pc)} vs ${esc(fechaCL(P.fecha).slice(0,5))}</div>`:''}</div></div>
   <p class="mut" style="margin:6px 0 0">Cuenta todas las caras de la categoría (todas las marcas) y cuántas son nuestras. El NSS es el indicador principal y <b>no se mezcla</b> con el puntaje comercial.</p></div>`+
  R.rows.map(r=>{const prv=P&&P.R.rows.find(x=>x.cat===r.cat);return `<div class="card cc"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b>${esc(r.cat)}</b><span style="font-weight:900;color:${r.bad?'var(--red)':colN(r.pc)}">${r.bad?'⚠ revisar':r.pc==null?'':Math.round(r.pc*100)+'%'}${prv&&prv.pc!=null&&r.pc!=null?` <small class="mut">${pp(r.pc-prv.pc)}</small>`:''}</span></div>
   ${r.t&&!r.bad?`<div class="cbar"><i style="width:${r.pc*100}%"></i></div>`:''}
   <div class="ccr"><span>🟢 Caras nuestras</span><button class="opt" data-nss="${esc(r.cat)}|n|-1"${dis} aria-label="Restar">−</button><input type="number" inputmode="numeric" min="0" class="nin" data-nssi="${esc(r.cat)}|n" value="${r.n||''}" placeholder="0"${dis}><button class="opt" data-nss="${esc(r.cat)}|n|1"${dis} aria-label="Sumar">+</button></div>
   <div class="ccr"><span>⚪ Caras totales</span><button class="opt" data-nss="${esc(r.cat)}|t|-1"${dis} aria-label="Restar">−</button><input type="number" inputmode="numeric" min="0" class="nin" data-nssi="${esc(r.cat)}|t" value="${r.t||''}" placeholder="0"${dis}><button class="opt" data-nss="${esc(r.cat)}|t|1"${dis} aria-label="Sumar">+</button></div>
   ${r.bad?'<div class="mut" style="color:var(--red);margin-top:6px">Las caras nuestras no pueden ser más que las totales.</div>':''}</div>`}).join('')}

/* ---------- Fase 4: acuerdos, precios y buenas prácticas ---------- */
const ACU_TPL=['Liberar espacio en cabecera','Reponer equipo de frío','Cambiar cartel de precio','Ajuste de inventario','Recuperar caras en góndola','Armar exhibición acordada'];
const PRE_MOT=['Precio distinto al cartel','Precio sobre lo acordado','Sin precio en góndola','Oferta no aplicada en caja'];
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function acuCarry(k){const pv=ALLV.filter(x=>x.k===k).sort((a,b)=>b.ts-a.ts)[0];return pv?(pv.acu||[]).filter(a=>a.est==='ab').map(a=>Object.assign({},a,{desde:a.desde||pv.fecha,id:uid()})):[]}
const vencido=a=>a.est==='ab'&&a.plazo&&a.plazo<hoyISO();
function pAcu(v,p,ro){const A=v.acu||[],P=v.pre||[],BP=v.bp||[],dis=ro?' disabled':'';
  const acu=A.map((a,i)=>`<div class="it"><div><b>${esc(a.txt)}</b><div class="m">${a.desde?`Viene de la visita del ${esc(fechaCL(a.desde).slice(0,5))} · `:''}${vencido(a)?'<b style="color:var(--red)">Vencido</b>':''}</div></div><div></div>
    <div class="qdet" style="grid-column:1/-1"><label>👤<select data-acf="${i}|resp"${dis}><option value="">Responsable…</option>${RESP.map(r=>`<option${a.resp===r?' selected':''}>${r}</option>`).join('')}</select></label><label>📅<input type="date" data-acf="${i}|plazo" value="${esc(a.plazo||'')}"${dis}></label></div>
    <div class="acts">${[['ab','Abierto'],['ok','✓ Cumplido'],['no','✕ No cumplido']].map(([k,t])=>`<button class="opt${a.est===k?' s-'+(k==='ab'?'par':k):''}" data-ace="${i}|${k}"${dis}>${t}</button>`).join('')}${ro?'':`<button class="opt" data-acdel="${i}" aria-label="Quitar">✕</button>`}</div></div>`).join('');
  const pre=P.map((x,i)=>`<div class="it"><div><b>${esc(x.prod)}</b><div class="m">${esc(x.mot||'')}${x.nota?' · '+esc(x.nota):''}</div></div><div class="num"><b style="color:var(--red)">${esc(x.visto||'–')}</b><div class="m">correcto ${esc(x.ok||'–')}</div></div>${ro?'':`<div class="acts"><button class="opt" data-predel="${i}">✕ Quitar</button></div>`}</div>`).join('');
  const bp=BP.map((x,i)=>`<div class="it"><div><b>${esc(x.txt)}</b></div><div>${x.f?`<img class="thumb" src="${x.f}" alt="Foto">`:''}</div>${ro?'':`<div class="acts"><button class="opt" data-foto="bp" data-id="${i}">📷 ${x.f?'Cambiar':'Foto'}</button><button class="opt" data-bpdel="${i}">✕ Quitar</button></div>`}</div>`).join('');
  const prods=[...new Set(stockDe(cur.k).map(r=>r.d).filter(Boolean))].slice(0,800);
  return `<div class="card"><p class="eyebrow">Paso 7 · Acuerdos con la sala</p><h2>${A.length?`${A.filter(a=>a.est==='ab').length} abiertos · ${A.filter(a=>a.est==='ok').length} cumplidos`:'Sin acuerdos registrados'}</h2>
   <p class="mut" style="margin:0 0 8px">Los acuerdos abiertos pasan solos a la próxima visita de esta sala para hacerles seguimiento.</p>${acu}
   ${ro?'':`<div class="chips" style="margin-top:8px">${ACU_TPL.map(t=>`<button class="chip" data-actpl="${esc(t)}">＋ ${esc(t)}</button>`).join('')}</div><div class="row" style="flex-wrap:nowrap"><input type="text" id="acuIn" placeholder="Escribe un acuerdo"><button class="btn pri" id="btnAcu">Agregar</button></div>`}</div>
   <div class="card"><p class="eyebrow">Precios a revisar</p>${pre||'<p class="mut" style="margin:0">Sin precios observados.</p>'}
   ${ro?'':`<div style="display:grid;gap:8px;margin-top:10px"><input type="text" id="preProd" list="dlProd" placeholder="Producto"><datalist id="dlProd">${prods.map(d=>`<option value="${esc(d)}">`).join('')}</datalist>
    <div class="row" style="flex-wrap:nowrap"><input type="text" id="preVis" inputmode="numeric" placeholder="Precio en sala"><input type="text" id="preOk" inputmode="numeric" placeholder="Precio correcto"></div>
    <select id="preMot"><option value="">Motivo…</option>${PRE_MOT.map(m=>`<option>${m}</option>`).join('')}</select><button class="btn pri" id="btnPre">Agregar precio</button></div>`}</div>
   <div class="card"><p class="eyebrow">Buenas prácticas</p><p class="mut" style="margin:0 0 6px">Algo bien hecho en la sala que vale la pena mostrar (con foto).</p>${bp}
   ${ro?'':`<div class="row" style="flex-wrap:nowrap;margin-top:8px"><input type="text" id="bpIn" placeholder="Describe la buena práctica"><button class="btn pri" id="btnBp">Agregar</button></div>`}</div>`}
const fmtPrecio=s=>{s=String(s||'').trim();return /^\d[\d.]*$/.test(s)?'$'+Number(s.replace(/\./g,'')).toLocaleString('es-CL'):s};
