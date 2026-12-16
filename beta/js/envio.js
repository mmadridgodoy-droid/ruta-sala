'use strict';
/* ---------- Envío de visitas a OneDrive (archivo Excel plano, listo para consolidar con Power Query / Power Automate) ---------- */
const descEAN=(k,e)=>{const r=(S.stock||[]).find(x=>x.k===k&&x.e===e)||(S.stock||[]).find(x=>x.e===e);if(r)return r.d;const m=Object.values(S.mae||{}).find(x=>x.e===e);return m?m.d:''};
function filasEnvio(vs){const cab=v=>{const s=salaDe(v.k)||{};return[v.id,fechaCL(v.fecha),v.sup||s.sup||'',s.cadn||v.k.split('|')[0],s.band||'',s.cod||v.k.split('|')[1],s.n||'']};
  const H0=['VisitaID','Fecha','Supervisor','Cadena','Bandera','Código local','Sala'];
  const VIS=[H0.concat(['Inicio','Cierre','Estado','NSS','Caras nuestras','Caras totales','Puntaje comercial','Quiebres','Accionados','Gestionados','Resueltos','Góndola encontrados','Góndola con stock','Exhib. implementadas','Exhibiciones','Ofertas con cartel','Ofertas a revisar','Exhib. nuestras','Exhib. competencia','Acuerdos abiertos','Acuerdos cumplidos','Precios a revisar','Fotos'])],
    NSS=[H0.concat(['Categoría','Caras nuestras','Caras totales','NSS'])],Q=[H0.concat(['EAN','Producto','Tipo','Acción','Responsable','Plazo','Comentario','Clasificación'])],
    ACU=[H0.concat(['Acuerdo','Responsable','Plazo','Estado','Desde visita'])],PRE=[H0.concat(['Producto','Precio en sala','Precio correcto','Motivo'])],OF=[H0.concat(['Oferta','Precio hoy','Corregido en sala','Precio año pasado','VAR %','Oferta año pasado','Vigencia año pasado','Vigencia hoy','Cartel'])];
  for(const v of vs){const s=salaDe(v.k);if(!s)continue;const c=cab(v),N=nssRes(v),hoy=v.fecha===hoyISO();let p=null;try{p=puntaje(s,v)}catch(e){}
    const qids=new Set(Object.keys(v.q||{}));const ql=[];
    if(hoy&&p)p.q.forEach(x=>{ql.push({e:x.e,d:x.d,t:x.t,dd:v.q[x.id]});qids.delete(x.id)});
    qids.forEach(id=>{const a=id.split('|');ql.push({e:a[2],d:descEAN(v.k,a[2]),t:a[3],dd:v.q[id]})});
    let acc=0,ges=0,res=0;ql.forEach(o=>{const k=qClase(o.dd);acc+=k.acc;ges+=k.gest;res+=k.res;const d=qNorm(o.dd);
      Q.push(c.concat([eanN(o.e),o.d,(TQ[o.t]||{}).n||'',d?QN[d.est]:'Sin revisar',d&&d.resp||'',d&&d.plazo?fechaCL(d.plazo):'',d&&d.com||'',k.res?'Resuelto':k.gest?'Gestionado':k.acc?'Accionado':'Sin acción']))});
    const C=compRes(v),A=v.acu||[],part=(p&&p.part)||[],g=i=>part[i]||{a:'',b:''};
    const fotos=Object.values(v.exh||{}).filter(o=>o.f).length+Object.values(v.of||{}).filter(o=>o.f).length+Object.values(v.q||{}).filter(o=>o&&o.f).length+(v.bp||[]).filter(b=>b.f).length;
    VIS.push(c.concat([v.ini||'',v.fin||'',v.fin?'Cerrada':'Abierta',N.pc==null?'':N.pc,N.n,N.t,v.snap?v.snap.total:(p?p.total:''),ql.length,acc,ges,res,g(1).a,g(1).b,g(2).a,g(2).b,g(3).a,g(3).b,C.n,C.c,A.filter(a=>a.est==='ab').length,A.filter(a=>a.est==='ok').length,(v.pre||[]).length,fotos]));
    N.rows.filter(r=>r.t||r.n).forEach(r=>NSS.push(c.concat([r.cat,r.n,r.t,r.pc==null?'':r.pc])));
    A.forEach(a=>ACU.push(c.concat([a.txt,a.resp||'',a.plazo?fechaCL(a.plazo):'',{ab:'Abierto',ok:'Cumplido',no:'No cumplido'}[a.est]||'',a.desde?fechaCL(a.desde):''])));
    if(p)p.pr.forEach(x=>{const o=(v.of||{})[x.id]||{},ef=effPr(x),r=varDe(x);OF.push(c.concat([x.t.split('$')[0].trim(),ef,ef!==x.pr?'Sí (era '+x.pr+')':'',x.pa||'',r==null?'':r,x.pt?x.pt.split('$')[0].trim():'',x.pl||'',x.d+' al '+x.h,{ok:'Con cartel',no:'FALTA CARTEL',na:'No aplica'}[o.e]||'Sin revisar']))});
    (v.pre||[]).forEach(x=>PRE.push(c.concat([x.prod,x.visto,x.ok,x.mot||''])))}
  return{VIS,NSS,Q,ACU,PRE,OF}}
const pendientesEnvio=()=>{const E=S.enviadas||{};return ALLV.filter(v=>v.fin&&tieneDatos(v)&&(!S.cfg.sup||H(v.sup)===H(S.cfg.sup))&&!E[v.id])};
async function enviarVisitas(modo){const m=$('#msgE');const vs=modo==='hoy'?ALLV.filter(v=>tieneDatos(v)&&v.fecha===hoyISO()&&(!S.cfg.sup||H(v.sup)===H(S.cfg.sup))):pendientesEnvio();
  if(!vs.length){if(m){m.className='msg';m.textContent=modo==='hoy'?'No hay visitas de hoy.':'✓ No hay visitas cerradas pendientes de enviar.'}return}
  const F=filasEnvio(vs),wb=XLSX.utils.book_new(),W=14,ad=(n,r,w,pc)=>XLSX.utils.book_append_sheet(wb,xHoja(r,w,pc),n),b7=[34,11,18,12,10,10,26];
  ad('Visitas',F.VIS,b7.concat([8,8,9,8,8,8,10,9,10,11,10,11,11,12,11,11,11,11,11,11,10,10,7]),[10]);ad('NSS',F.NSS,b7.concat([18,12,12,9]),[10]);ad('Quiebres',F.Q,b7.concat([15,40,18,24,18,11,30,12]));ad('Acuerdos',F.ACU,b7.concat([40,18,11,12,12]));ad('Precios',F.PRE,b7.concat([40,13,13,24]));ad('Ofertas',F.OF,b7.concat([40,12,16,14,9,40,22,22,13]),[11]);
  const d=new Date(),hh=String(d.getHours()).padStart(2,'0')+String(d.getMinutes()).padStart(2,'0'),sup=H(S.cfg.sup||vs[0].sup||'SUP').replace(/\s+/g,'_');
  const nombre=`Sala360_${sup}_${hoyISO()}_${hh}.xlsx`,buf=XLSX.write(wb,{type:'array',bookType:'xlsx'}),file=new File([buf],nombre,{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  let ok=false;try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:nombre});ok=true}}catch(e){if(e&&e.name==='AbortError'){if(m){m.className='msg err';m.textContent='Envío cancelado. Las visitas siguen pendientes.'}return}}
  if(!ok){try{XLSX.writeFile(wb,nombre);ok=true}catch(e){if(m){m.className='msg err';m.textContent='No se pudo crear el archivo.'}return}}
  S.enviadas=S.enviadas||{};vs.filter(v=>v.fin).forEach(v=>{S.enviadas[v.id]=Date.now()});await guardar('enviadas');render(true);
  const m2=$('#msgE');if(m2){m2.className='msg';m2.textContent=`✓ ${nombre}: ${vs.length} visita${vs.length>1?'s':''}. Guárdalo en OneDrive › Escaneos › Sala 360 › Visitas.`}}
