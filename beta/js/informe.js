'use strict';
/* ---------- Fase 5: informe ejecutivo (se imprime o guarda como PDF) ---------- */
function informe(v,s){if(!v||!s)return;const cur0=cur;cur=s;try{
  const p=puntaje(s,v),N=nssRes(v),P=nssPrev(v),R=resumenQ(v,p.q),C=compRes(v),tot=v.snap?v.snap.total:p.total;
  const pcs=x=>x==null?'–':Math.round(x*100)+'%',col=x=>x>=85?'#169B62':x>=65?'#C98A00':'#E4002B';
  const kpi=(t,b,c,sub)=>`<div class="k"><small>${t}</small><b style="color:${c||'#0E1B2E'}">${b}</b>${sub?`<span>${sub}</span>`:''}</div>`;
  const tabla=(hd,rows)=>rows.length?`<table><thead><tr>${hd.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`:'<p class="nd">Sin registros.</p>';
  const q=p.q.map(x=>({x,d:qNorm(v.q[x.id]),c:qClase(v.q[x.id])})).sort((a,b)=>a.c.res-b.c.res||'NQT'.indexOf(a.x.t)-'NQT'.indexOf(b.x.t));
  const sinCartel=p.pr.filter(x=>(v.of[x.id]||{}).e==='no'),exNo=p.ex.filter(x=>['no','par'].includes((v.exh[x.id]||{}).e));
  const fotos=[];const addF=(f,t)=>{if(f&&fotos.length<12)fotos.push({f,t})};
  q.forEach(o=>addF(o.d&&o.d.f,'Quiebre: '+o.x.d));p.ex.forEach(x=>addF((v.exh[x.id]||{}).f,'Exhibición: '+(x.tipo||'')+' '+(x.ubi||'')));p.pr.forEach(x=>addF((v.of[x.id]||{}).f,'Oferta: '+x.t.split('$')[0]));
  C.rows.forEach(r=>r.det.forEach(d=>addF(d.f,'Competencia: '+r.cat+' · '+(d.emp||'')+(d.marca?' '+d.marca:''))));(v.bp||[]).forEach(b=>addF(b.f,'Buena práctica: '+b.txt));(v.exAd||[]).forEach(x=>addF(x.f,'Exhibición adicional: '+x.tipo+' '+(x.ubi||'')));
  const pend=[];const qs=p.q.length-R.acc;if(qs)pend.push(qs+' quiebres sin acción');const ab=(v.acu||[]).filter(a=>a.est==='ab').length;if(ab)pend.push(ab+' acuerdos abiertos');if(sinCartel.length)pend.push(sinCartel.length+' ofertas sin cartel');if(exNo.length)pend.push(exNo.length+' exhibiciones no implementadas o parciales');const nf=p.sk.length-p.sc;if(nf)pend.push(nf+' productos con stock no encontrados en góndola');
  const h=`<div class="pg">
   <header><div><div class="lg">360</div></div><div style="flex:1"><h1>Informe de visita · ${esc(s.n)}</h1><p>${esc(s.cadn)} · Local ${esc(s.cod)} · ${esc(fechaCL(v.fecha))} · ${esc(v.ini||'')}${v.fin?' – '+esc(v.fin):' (visita abierta)'} · Supervisor: ${esc(v.sup||s.sup||'')}${s.jefe?' · Jefe de sala: '+esc(s.jefe):''}</p></div></header>
   <section class="ks">${kpi('NSS · indicador principal',pcs(N.pc),N.pc==null?'#66748A':colN(N.pc).replace('var(--green)','#169B62').replace('var(--amber)','#C98A00').replace('var(--red)','#E4002B'),N.pc==null?'Sin conteo':`${N.n}/${N.t} caras${P?' · '+pp(N.pc-P.pc)+' vs '+fechaCL(P.fecha).slice(0,5):''}`)}
    ${kpi('Puntaje comercial',tot+'/100',col(tot),'No incluye NSS')}
    ${kpi('Quiebres',R.n?`${R.acc}/${R.n}`:'0',R.n&&R.acc<R.n?'#E4002B':'#169B62',R.n?`accionados · ${R.res} resueltos`:'sin quiebres')}
    ${kpi('Exhib. vs competencia',pcs(C.pc),'#0E1B2E',C.n+C.c?`${C.n} nuestras · ${C.c} comp.`:'sin conteo')}</section>
   <h2>Puntaje comercial por componente</h2>${tabla(['Componente','Logrado','Avance','Vale'],p.part.map(x=>[x.n,`${f1(x.a)} de ${x.b}`,Math.round(x.v*100)+'%',x.w+' pts']))}
   ${N.pc!=null?`<h2>NSS por categoría</h2>${tabla(['Categoría','Caras nuestras','Caras totales','NSS'],N.rows.filter(r=>r.t).map(r=>[r.cat,r.n,r.t,r.bad?'Revisar':pcs(r.pc)]))}`:''}
   <h2>Quiebres y acciones</h2>${tabla(['Producto','Tipo','Stock','Acción','Responsable','Plazo','Comentario'],q.slice(0,60).map(o=>[esc(o.x.d),TQ[o.x.t].n,f1(o.x.st),o.d?esc(QN[o.d.est]):'<b style="color:#E4002B">Sin acción</b>',esc(o.d&&o.d.resp||''),o.d&&o.d.plazo?fechaCL(o.d.plazo).slice(0,5):'',esc(o.d&&o.d.com||'')]))}${q.length>60?`<p class="nd">… y ${q.length-60} más (ver Excel).</p>`:''}
   <h2>Acuerdos con la sala</h2>${tabla(['Acuerdo','Responsable','Plazo','Estado'],(v.acu||[]).map(a=>[esc(a.txt)+(a.desde?` <small>(desde ${fechaCL(a.desde).slice(0,5)})</small>`:''),esc(a.resp||''),a.plazo?fechaCL(a.plazo).slice(0,5):'',{ab:'Abierto',ok:'✓ Cumplido',no:'✕ No cumplido'}[a.est]||'']))}
   ${sinCartel.length?`<h2>Promociones sin cartel</h2>${tabla(['Oferta','Precio hoy','Año pasado','VAR','Vigencia'],sinCartel.map(x=>{const r=varDe(x);return[esc(x.t.split('$')[0]),esc(effPr(x)),esc(x.pa||'–'),r==null?'':`<b style="color:${r<=0?'#169B62':'#E4002B'}">${fmtVar(r)}</b>`,esc(x.d+' al '+x.h)]}))}`:''}
   ${(()=>{const cmp=p.pr.filter(x=>x.pa);if(!cmp.length)return '';const sm={};cmp.forEach(x=>{const g=gLab(gProm(x)).replace('ANDINA · ',''),r=varDe(x);if(r==null)return;sm[g]=sm[g]||{n:0,s:0};sm[g].n++;sm[g].s+=r});return `<h2>Ofertas vs. mismo período del año pasado${p.pr.find(x=>x.pl)?' ('+esc(p.pr.find(x=>x.pl).pl)+')':''}</h2>`+tabla(['Categoría','Ofertas comparadas','VAR promedio'],Object.keys(sm).sort().map(g=>[esc(g),sm[g].n,fmtVar(sm[g].s/sm[g].n)]))})()}
   ${exNo.length?`<h2>Exhibiciones pendientes</h2>${tabla(['Exhibición','Productos','Estado','Motivo'],exNo.map(x=>{const o=v.exh[x.id]||{};return[esc((x.tipo||'')+(x.ubi?' · '+x.ubi:'')),esc(x.prod),o.e==='par'?'Parcial':'No implementada',esc(o.m||'')]}))}`:''}
   ${(v.exAd||[]).length?`<h2>Exhibiciones adicionales (no negociadas)</h2>${tabla(['Empresa','Categoría','Tipo','Ubicación'],v.exAd.map(x=>[esc((EMP_AD.find(e=>e[0]===x.emp)||[,x.emp])[1]),esc(x.cat||''),esc(x.tipo),esc(x.ubi||'')]))}`:''}
   ${(v.pre||[]).length?`<h2>Precios a revisar</h2>${tabla(['Producto','En sala','Correcto','Motivo'],v.pre.map(x=>[esc(x.prod),esc(x.visto),esc(x.ok),esc(x.mot||'')]))}`:''}
   ${(v.bp||[]).length?`<h2>Buenas prácticas</h2><ul>${v.bp.map(b=>`<li>${esc(b.txt)}</li>`).join('')}</ul>`:''}
   <h2>Pendientes para la próxima visita</h2>${pend.length?`<ul>${pend.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p class="nd">✓ Sala sin pendientes.</p>'}
   ${fotos.length?`<h2>Evidencia fotográfica</h2><div class="ft">${fotos.map(x=>`<figure><img src="${x.f}" alt=""><figcaption>${esc(x.t)}</figcaption></figure>`).join('')}</div>`:''}
   <footer>Sala 360 · ${esc(APP_VER)} · generado el ${esc(new Date().toLocaleString('es-CL'))}</footer></div>`;
  let box=document.getElementById('print');if(!box){box=document.createElement('div');box.id='print';document.body.appendChild(box)}box.innerHTML='<div class="pbar"><button class="btn red" id="btnPrt">🖨 Imprimir / Guardar PDF</button><button class="btn" id="btnPrtX">Cerrar</button></div>'+h;
  const t0=document.title;document.title=`Informe_${s.cod}_${v.fecha}`;document.body.classList.add('printing');
  const fin=()=>{document.body.classList.remove('printing');document.title=t0;window.removeEventListener('afterprint',fin)};window.addEventListener('afterprint',fin);
  window.scrollTo(0,0);setTimeout(()=>{try{window.print()}catch(e){}},250);
 }finally{cur=cur0}}
