'use strict';
/* ---------- Excel ---------- */
function xHoja(rows,cols,pcts){const ws=XLSX.utils.aoa_to_sheet(rows);ws['!cols']=cols.map(w=>({wch:w}));const h=rows[0]||[],ie=h.indexOf('EAN');
  for(let r=1;r<rows.length;r++){if(ie>=0){const c=ws[XLSX.utils.encode_cell({r,c:ie})];if(c&&c.t==='n')c.z='0'}(pcts||[]).forEach(j=>{const c=ws[XLSX.utils.encode_cell({r,c:j})];if(c&&c.t==='n')c.z='0%'})}
  if(rows.length>1&&ie>=0)ws['!autofilter']={ref:ws['!ref']};return ws}
const eanN=e=>/^\d{1,15}$/.test(e)?Number(e):e;
const ordP=(a,b)=>sortG(a[0]==='ANDINA'?'ANDINA · '+a[1]:a[0],b[0]==='ANDINA'?'ANDINA · '+b[1]:b[0]);
function filasQ(v,p){return[['Empresa','Categoría','Tipo','EAN','Producto','Stock','Tránsito','Pedido Andina (SAP)','Estado de la acción','Responsable','Plazo','Comentario','Clasificación','Foto'],...p.q.map(x=>{const d=qNorm(v.q[x.id]),c=qClase(d),pd=pedidoDe(x);return[...[gStock(x).e,gStock(x).e==='ANDINA'?gStock(x).cat:''],TQ[x.t].n,eanN(x.e),x.d,x.st,x.tr||0,pd?pd.n.replace(/^\S+\s/,''):'',d?QN[d.est]:'Sin revisar',d&&d.resp||'',d&&d.plazo?fechaCL(d.plazo):'',d&&d.com||'',c.res?'Resuelto':c.gest?'Gestionado':c.acc?'Accionado':'Sin acción',d&&d.f?'Sí':'']}).sort(ordP)]}
/* Exhibiciones del día: todas las salas visitadas hoy en un solo Excel */
function visitasHoyExh(){const hoy=hoyISO();let L;if(typeof ALLV!=='undefined'){const m={};ALLV.concat(Object.values(V||{})).filter(v=>v&&v.fecha===hoy&&v.k).forEach(v=>{if(!m[v.k]||(m[v.k].ts||0)<(v.ts||0))m[v.k]=v});L=Object.values(m)}else L=Object.entries(V||{}).filter(([k,v])=>v&&v.fecha===hoy).map(([k,v])=>Object.assign({k},v));
  return L.filter(v=>Object.keys(v.exh||{}).some(id=>v.exh[id]&&v.exh[id].e)||(v.exAd||[]).length)}
function bajarExhDia(){const L=visitasHoyExh(),m=document.getElementById('msgExD');if(!L.length){if(m){m.className='msg';m.textContent='Hoy no hay exhibiciones marcadas.'}return}
  const EST={si:'Implementada',par:'Parcial',no:'No implementada'},R=[['Fecha','Cadena','Local','Sala','Empresa','Categoría','Campaña','Tipo','Ubicación','Productos','Estado','Motivo','Foto']],AD=[['Fecha','Cadena','Local','Sala','Empresa','Categoría','Tipo','Ubicación','Productos','Foto']];let ni=0,np=0,nn=0;
  L.forEach(v=>{const s=(S.base||[]).find(x=>x.k===v.k)||{};exhDe(v.k).forEach(x=>{const o=v.exh[x.id]||{},g=gExh(x);if(o.e==='si')ni++;else if(o.e==='par')np++;else if(o.e==='no')nn++;
     R.push([hoyCL(),s.cadn||'',s.cod||'',s.n||v.k,g.e,g.e==='ANDINA'?g.cat:'',x.camp||'',x.tipo||'',x.ubi||'',x.prod||'',EST[o.e]||'Sin revisar',o.m||'',o.f?'Sí':''])});
    (v.exAd||[]).forEach(a=>AD.push([hoyCL(),s.cadn||'',s.cod||'',s.n||v.k,(EMP_AD.find(e=>e[0]===a.emp)||[,a.emp])[1],a.cat||'',a.tipo,a.ubi||'',a.prod||'',a.f?'Sí':'']))});
  const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,xHoja(R,[11,12,8,26,10,14,22,14,22,50,15,20,5]),'Exhibiciones');if(AD.length>1)XLSX.utils.book_append_sheet(wb,xHoja(AD,[11,12,8,26,16,14,16,22,40,5]),'Adicionales');
  try{XLSX.writeFile(wb,`Exhibiciones_${hoyISO()}_${L.length}salas.xlsx`);if(m){m.className='msg';m.textContent=`✓ ${L.length} salas · ${ni} implementadas · ${np} parciales · ${nn} no implementadas.`}}catch(e){if(m){m.className='msg err';m.textContent='No se pudo descargar.'}}}
/* Lista de góndola según el filtro actual (categoría + vista), para descargar solo eso */
const obs2=(r,v)=>v.scan[r.e]?(r.st>0?'OK':'Encontrado pero sistema dice stock '+f1(r.st||0)):(r.st>0?'Con stock y NO encontrado':'Sin stock (quiebre)');
function lista2(v,p){const l0=p.all.filter(r=>!f2.cat||gLab(gStock(r))===f2.cat);
  return f2.vista==='enc'?l0.filter(r=>v.scan[r.e]):f2.vista==='nc'?l0.filter(r=>v.scan[r.e]&&!(r.st>0)):f2.vista==='todos'?l0:l0.filter(r=>!v.scan[r.e])}
/* Imagen de la lista de góndola (para WhatsApp): dibuja la lista filtrada completa en una sola imagen */
async function imagenVista2(){const v=visita(cur.k),p=puntaje(cur),m=document.getElementById('msgV2'),L=lista2(v,p);
  if(!L.length){if(m){m.className='msg';m.textContent='No hay productos en esta vista.'}return}
  const nomV={pend:'Faltantes',enc:'Encontrados',nc:'No cuadra',todos:'Todos'}[f2.vista]||'';
  const rows=L.slice().sort((a,b)=>String(gLab(gStock(a))).localeCompare(String(gLab(gStock(b))))||(a.st??0)-(b.st??0)).slice(0,300);
  const W=1080,P=40,RH=92,HH=230,H=HH+rows.length*RH+90,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  x.fillStyle='#F3F5F8';x.fillRect(0,0,W,H);x.fillStyle='#0E1B2E';x.fillRect(0,0,W,HH-40);
  x.fillStyle='#E4002B';x.fillRect(P,36,72,72);x.fillStyle='#fff';x.font='900 30px Arial';x.textAlign='center';x.fillText('360',P+36,83);x.textAlign='left';
  x.font='800 40px Arial';x.fillText(String(cur.n||'').slice(0,34),P+96,72);x.font='400 26px Arial';x.fillStyle='rgba(255,255,255,.8)';x.fillText(`${cur.cadn||''} · ${fechaCL(hoyISO())} · ${f2.cat||'Todas las categorías'} · ${nomV} (${L.length})`.slice(0,70),P+96,110);
  x.fillStyle='#0E1B2E';x.font='700 24px Arial';x.fillText('PRODUCTO',P,HH-6);x.textAlign='right';x.fillText('STOCK',W-P-150,HH-6);x.fillText('TRÁNSITO',W-P,HH-6);x.textAlign='left';
  const fit=(t,w)=>{t=String(t||'');while(t.length>3&&x.measureText(t).width>w)t=t.slice(0,-2);return t};
  rows.forEach((r,i)=>{const y=HH+i*RH,sc=v.scan[r.e];x.fillStyle=i%2?'#fff':'#F9FAFC';x.fillRect(P-16,y+8,W-2*P+32,RH-8);
    x.fillStyle=sc?'#169B62':!(r.st>0)?'#E4002B':'#C98A00';x.fillRect(P-16,y+8,8,RH-8);
    x.fillStyle='#16202E';x.font='700 30px Arial';x.fillText(fit(r.d,W-2*P-300),P+6,y+46);
    x.fillStyle='#66748A';x.font='400 22px Arial';x.fillText(fit(`${gLab(gStock(r))} · EAN ${r.e||'—'} · ${obs2(r,v)}`,W-2*P-300),P+6,y+80);
    x.textAlign='right';x.font='800 34px Arial';x.fillStyle=(r.st??0)<=0?'#E4002B':'#16202E';x.fillText(String(r.st??0),W-P-150,y+58);x.fillStyle='#16202E';x.fillText(String(r.tr||0),W-P,y+58);x.textAlign='left'});
  x.fillStyle='#66748A';x.font='400 22px Arial';x.fillText(`Sala 360 · ${new Date().toLocaleString('es-CL')}${L.length>rows.length?` · se muestran ${rows.length} de ${L.length}`:''}`,P,H-36);
  const blob=await new Promise(res=>cv.toBlob(res,'image/png')),nombre=`Gondola_${cur.cod}_${nomV.replace(/ /g,'_')}_${hoyISO()}.png`,file=new File([blob],nombre,{type:'image/png'});
  try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:nombre});if(m){m.className='msg';m.textContent='✓ Imagen lista para compartir.'}return}}catch(e){if(e&&e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nombre;document.body.appendChild(a);a.click();a.remove();if(m){m.className='msg';m.textContent='✓ Imagen descargada: '+nombre}}
function bajarVista2(){const v=visita(cur.k),p=puntaje(cur),m=document.getElementById('msgV2'),L=lista2(v,p);
  if(!L.length){if(m){m.className='msg';m.textContent='No hay productos en esta vista.'}return}
  const nomV={pend:'Faltantes',enc:'Encontrados',nc:'No cuadra',todos:'Todos'}[f2.vista]||'';
  const rows=L.map(r=>{const g=gStock(r);return[g.e,g.cat||'',r.s||'',eanN(r.e),r.d,r.st??0,r.tr||0,v.scan[r.e]?'Encontrado':'No encontrado',obs2(r,v)]}).sort((a,b)=>String(a[1]).localeCompare(String(b[1]))||a[5]-b[5]);
  const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,xHoja([['EMPRESA','CATEGORIA','SUBCATEGORIA','EAN','PRODUCTO','STOCK','TRANSITO','ESTADO','OBSERVACION'],...rows],[10,16,18,15,42,8,9,13,34]),'Gondola');
  const cat=(f2.cat||'Todas').replace(/[^\wÁÉÍÓÚÑáéíóúñ]+/g,'_').slice(0,30);
  try{XLSX.writeFile(wb,`Gondola_${cur.cod}_${cat}_${nomV.replace(/ /g,'_')}_${hoyISO()}.xlsx`);if(m){m.className='msg';m.textContent=`✓ ${rows.length} productos · ${f2.cat||'todas las categorías'} · ${nomV}`}}catch(e){if(m){m.className='msg err';m.textContent='No se pudo descargar.'}}}
function bajarNF(){const v=visita(cur.k),p=puntaje(cur),m=$('#msg2');
  const rows=p.sk.filter(r=>!v.scan[r.e]).map(r=>{const g=gStock(r);return[g.e,g.cat,r.s,eanN(r.e),r.d,r.st,r.tr||0]}).sort((a,b)=>ordP(a,b)||String(a[4]).localeCompare(String(b[4])));
  if(!rows.length&&!p.q.length){if(m){m.className='msg';m.textContent='✓ No hay faltantes en esta sala.'}return}
  const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,xHoja([['EMPRESA','CATEGORIA','SUBCATEGORIA','EAN','PRODUCTO','STOCK','TRANSITO'],...rows],[10,16,18,15,42,8,9]),'No encontrados');
  XLSX.utils.book_append_sheet(wb,xHoja(filasQ(v,p),[10,16,20,15,42,8,9,28,22,18,11,30,12,6]),'Quiebres y acciones');
  try{XLSX.writeFile(wb,`Faltantes_${cur.cod}_${hoyISO()}.xlsx`);if(m){m.className='msg';m.textContent=`Excel descargado: ${rows.length} no encontrados y ${p.q.length} quiebres.`}}catch(e){if(m){m.className='msg err';m.textContent='No se pudo descargar aquí.'}}}
function excel(vv,ss){const cur0=cur;if(ss)cur=ss;const v=vv||visita(cur.k),p=puntaje(cur,v),wb=XLSX.utils.book_new(),A=(n,ws)=>XLSX.utils.book_append_sheet(wb,ws,n),st=x=>{const g=x;return[g.e,g.e==='ANDINA'?g.cat:'']};
  A('Resumen',xHoja([['Sala',cur.n],['Cadena',cur.cadn],['Código',cur.cod],['Supervisor',cur.sup],['Fecha',fechaCL(v.fecha||hoyISO())],['Inicio',v.ini||''],['Cierre',v.fin||''],['NSS (caras nuestras / totales)',nssRes(v).pc==null?'':nssRes(v).pc],['Puntaje comercial (0 a 100)',p.total],['Quiebres accionados / gestionados / resueltos',(r=>r.acc+' / '+r.gest+' / '+r.res+' de '+r.n)(resumenQ(v,p.q))],[],['Componente','Vale (pts)','Avance','Logrado','Total'],...p.part.map(x=>[x.n,x.w,x.v,x.a,x.b])],[34,26,10,10,10],[2]));{const c=wb.Sheets['Resumen']['B8'];if(c&&c.t==='n')c.z='0%'}
  const dg=desglose(v,p),fr=(a,b)=>b?a/b:'';
  A('Por empresa y categoría',xHoja([['Empresa','Categoría','Góndola encontrados','Góndola con stock','% Góndola','Quiebres gestionados','Quiebres','% Quiebres','Exhib. implementadas','Exhibiciones','% Exhib.','Ofertas con cartel','Ofertas a revisar','% Carteles'],
    ...dg.map(d=>{const[e,c]=d.g.split(' · ');return[e,c||'',d.gE,d.gT,fr(d.gE,d.gT),d.qG,d.qT,fr(d.qG,d.qT),d.eOk,d.eT,fr(d.eOk,d.eT),d.cOk,d.cT,fr(d.cOk,d.cT)]})],[10,16,11,11,10,11,9,10,11,11,9,11,11,10],[4,7,10,13]));
  A('Quiebres y acciones',xHoja(filasQ(v,p),[10,16,20,15,42,8,9,28,22,18,11,30,12,6]));
  const eo={'NO ENCONTRADO':0,'Encontrado':1,'Quiebre (stock 0)':2};
  A('Góndola',xHoja([['Estado','Empresa','Categoría','Subcategoría','EAN','Producto','Stock','Tránsito','Hora escaneo'],...p.all.map(r=>[v.scan[r.e]?'Encontrado':r.st>0?'NO ENCONTRADO':'Quiebre (stock 0)',...st(gStock(r)),r.s,eanN(r.e),r.d,r.st,r.tr||0,v.scan[r.e]?hora(v.scan[r.e]):'']).sort((a,b)=>eo[a[0]]-eo[b[0]]||ordP(a.slice(1),b.slice(1))||String(a[5]).localeCompare(String(b[5])))],[16,10,16,18,15,42,8,9,12]));
  A('Exhibiciones',xHoja([['Empresa','Categoría','Campaña','Tipo','Ubicación','Productos','Cantidad','Desde','Hasta','Estado','Motivo','Foto'],...p.ex.map(x=>{const o=v.exh[x.id]||{};return[...st(gExh(x)),x.camp,x.tipo,x.ubi,x.prod,x.cant,x.d,x.h,{si:'Implementada',par:'Parcial',no:'No implementada'}[o.e]||'Sin revisar',o.m||'',o.f?'Sí':'']}).sort(ordP)],[10,14,22,12,22,50,8,11,11,14,18,5]));
  A('Ofertas',xHoja([['Empresa','Categoría','Subcategoría','Campaña','Oferta','Precio hoy','Corregido en sala','Precio año pasado','VAR %','Oferta año pasado','Vigencia','Cartel','Foto'],...p.pr.map(x=>{const o=v.of[x.id]||{},g=gProm(x),ef=effPr(x),r=varDe(x);return[...st(g),g.sub,x.camp,x.t,ef,ef!==x.pr?'Sí (era '+x.pr+')':'',x.pa||'',r==null?'':r,x.pt||'',x.d+' al '+x.h,{ok:'Con cartel',no:'FALTA CARTEL',na:'No aplica'}[o.e]||'Sin revisar',o.f?'Sí':'']}).sort(ordP)],[10,14,10,24,40,12,16,14,9,40,22,13,5],[8]));
  {const C=compRes(v);if((v.exAd||[]).length)A('Exhib. adicionales',xHoja([['Empresa','Categoría','Tipo','Ubicación','Productos','Foto'],...v.exAd.map(x=>[(EMP_AD.find(e=>e[0]===x.emp)||[,x.emp])[1],x.cat||'',x.tipo,x.ubi||'',x.prod||'',x.f?'Sí':''])],[16,16,18,26,40,6]));
  A('Competencia',xHoja([['Categoría','Nuestras','Competencia','% nuestro','Resultado'],...C.rows.filter(r=>r.n+r.c).map(r=>[r.cat,r.n,r.c,r.pc,txtC(r.pc)]),['TOTAL SALA',C.n,C.c,C.pc==null?'':C.pc,txtC(C.pc)],[],['Detalle competencia'],['Categoría','Empresa','Tipo','Foto'],...C.rows.flatMap(r=>r.det.map(d=>[r.cat,d.emp,d.tipo,d.f?'Sí':'']))],[18,12,13,11,12],[3]))}
  {const N=nssRes(v);A('NSS',xHoja([['Categoría','Caras nuestras','Caras totales','NSS %'],...N.rows.filter(r=>r.t||r.n).map(r=>[r.cat,r.n,r.t,r.pc==null?'Revisar':r.pc]),['TOTAL SALA',N.n,N.t,N.pc==null?'':N.pc]],[18,14,14,10],[3]))}
  if((v.acu||[]).length)A('Acuerdos',xHoja([['Acuerdo','Responsable','Plazo','Estado','Desde visita'],...v.acu.map(a=>[a.txt,a.resp||'',fechaCL(a.plazo||''),{ab:'Abierto',ok:'Cumplido',no:'No cumplido'}[a.est]||'',a.desde?fechaCL(a.desde):''])],[40,18,12,12,12]));
  if((v.pre||[]).length)A('Precios',xHoja([['Producto','Precio en sala','Precio correcto','Motivo'],...v.pre.map(x=>[x.prod,x.visto,x.ok,x.mot||''])],[42,14,14,26]));
  if((v.bp||[]).length)A('Buenas prácticas',xHoja([['Buena práctica','Foto'],...v.bp.map(x=>[x.txt,x.f?'Sí':''])],[60,6]));
  const nombre=`Visita_${cur.cod}_${v.fecha||hoyISO()}_${String(v.ts||'').slice(-6)}.xlsx`;try{XLSX.writeFile(wb,nombre);const mx=$('#msgX');if(mx){mx.className='msg';mx.textContent='Excel descargado: '+nombre}}catch(e){const mx=$('#msgX');if(mx){mx.className='msg err';mx.textContent='No se pudo descargar aquí.'}}cur=cur0}
