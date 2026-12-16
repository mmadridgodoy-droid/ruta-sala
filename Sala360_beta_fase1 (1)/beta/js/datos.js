'use strict';
/* ---------- lectura de Excel ---------- */
const leer=async f=>XLSX.read(await f.arrayBuffer(),{type:'array',cellDates:true});
function hoja(wb,need,name,any){for(const n of name?[name]:wb.SheetNames){const ws=wb.Sheets[n];if(!ws||!ws['!ref'])continue;const rg=XLSX.utils.decode_range(ws['!ref']);rg.s.c=0;rg.s.r=0;
  const a0=XLSX.utils.sheet_to_json(ws,{header:1,defval:'',raw:true,range:{s:rg.s,e:{c:rg.e.c,r:Math.min(rg.e.r,11)}}});
  for(let i=0;i<a0.length;i++){const h=a0[i].map(H);if(need.every(k=>h.includes(H(k)))&&(!any||any.some(k=>h.includes(H(k))))){const a=XLSX.utils.sheet_to_json(ws,{header:1,defval:'',raw:true,range:rg});return{h,rows:a.slice(i+1),n}}}}return null}
function pBase(wb){const t=hoja(wb,['NUMERO DE LOCAL','NOMBRE LOCAL','CADENA','SUPERVISOR']);if(!t)throw 'La base de salas necesita las columnas número de local, NOMBRE LOCAL, CADENA y SUPERVISOR.';
  const g=k=>t.h.indexOf(H(k)),out=[];for(const r of t.rows){const cod=String(r[g('NUMERO DE LOCAL')]??'').trim().toUpperCase(),cadn=String(r[g('CADENA')]??'').trim();if(!cod||!CADMAP[cadn])continue;
    out.push({k:CADMAP[cadn]+'|'+cod,cad:CADMAP[cadn],cod,cadn:({'RENDIC HNOS. S.A.':'UNIMARC','STA.ISABEL':'SANTA ISABEL'})[cadn]||cadn,band:BANDMAP[cadn]||'',n:String(r[g('NOMBRE LOCAL')]??'').trim().replace(/\s+/g,' '),sup:supN(r[g('SUPERVISOR')]),c1:g('N° DE CLIENTE C1')>=0?String(r[g('N° DE CLIENTE C1')]??'').trim():'',jefe:g('JEFE DE SALA')>=0?String(r[g('JEFE DE SALA')]??'').trim():'',suc:g('SUCURSAL')>=0?String(r[g('SUCURSAL')]??'').trim():'',dir:g('DIRECCIÓN')>=0?String(r[g('DIRECCIÓN')]??'').trim():''});}
  if(!out.length)throw 'No encontré salas en la base.';return out}
function pStock(wb){const out=[];const map={WM:'WM',CENCO:'CENCO',TOTTUS:'TOTTUS',SMU:'SMU'};
  for(const n of wb.SheetNames){const cad=map[H(n)];if(!cad)continue;const t=hoja(wb,['EAN','STOCK'],n);if(!t)continue;
    const one=(...k)=>{for(const x of k){const i=t.h.indexOf(H(x));if(i>=0)return i}return -1};
    const iCod=one('NRO SALA WM','COD LOCALFISICO','CENTRO'),iNom=one('NOMBRE SALA'),iE=one('EAN'),iSku=one('SKU ANDINA','ANDINA'),iD=one('DESCRIPCION ANDINA','PRODUCTO'),iC=one('CATEGORIA'),iS=one('SUBCATEGORIA','SUB CATEGORIA'),iSt=one('STOCK'),iTr=one('TRANSITOS','TRANSITO'),iMin=one('MIN PRES','MIN PRESENT');
    for(const r of t.rows){let cod=iCod>=0?String(r[iCod]??'').trim():'';if(!cod&&iNom>=0){const m=String(r[iNom]??'').match(/^\s*([A-Z]?\d+)/i);cod=m?m[1]:''}cod=cod.toUpperCase();if(!cod)continue;
      out.push({k:cad+'|'+cod,e:nz(r[iE]),sku:String(r[iSku]??'').trim(),d:String(r[iD]??'').trim(),c:String(r[iC]??'').trim().toUpperCase()||'SIN CATEGORÍA',s:String(r[iS]??'').trim(),st:N(r[iSt]),tr:iTr>=0?N(r[iTr]):null,mn:iMin>=0?N(r[iMin]):null});}}
  if(!out.length)throw 'No encontré las hojas WM, CENCO, TOTTUS o SMU con EAN y STOCK.';return out}
const fd=v=>v instanceof Date?v.toLocaleDateString('es-CL'):String(v??'').trim();
function pExh(wb){const t=hoja(wb,['CADENA','COD_LOCAL','PROVEEDOR','TIPO_EXHIBICION']);if(!t)throw 'El archivo de exhibiciones necesita el formato consolidado (CADENA, COD_LOCAL, PROVEEDOR, TIPO_EXHIBICION…).';
  const g=k=>t.h.indexOf(H(k));return t.rows.filter(r=>r[g('CADENA')]).map((r,i)=>({id:'X'+i+'_'+String(r[g('COD_LOCAL')]),k:String(r[g('CADENA')]).trim()+'|'+String(r[g('COD_LOCAL')]).trim().toUpperCase(),prov:String(r[g('PROVEEDOR')]??''),camp:String(r[g('CAMPAÑA')]??''),tipo:String(r[g('TIPO_EXHIBICION')]??''),ubi:String(r[g('UBICACION')]??''),prod:String(r[g('PRODUCTOS')]??''),n:N(r[g('N_SKU')]),cant:N(r[g('CANTIDAD')]),d:fd(r[g('DESDE')]),h:fd(r[g('HASTA')])}))}
function fechaSheet(s){const m=s.match(/(\d{1,2})-(\d{1,2})-(\d{2,4})\s*al\s*(\d{1,2})-(\d{1,2})-(\d{2,4})/i);if(!m)return null;const y=v=>v.length===2?2000+ +v:+v;const b=s.slice(0,m.index).replace(/[()]/g,' ').trim().toUpperCase();if(!b)return null;return{b:b==='STA ISA'?'SISA':b,d:new Date(y(m[3]),m[2]-1,+m[1]),h:new Date(y(m[6]),m[5]-1,+m[4],23,59)}}
function pPromo(wb){const hoy=new Date(),hs=wb.SheetNames.map(n=>({n,f:fechaSheet(n)})).filter(x=>x.f);const elig=new Map();
  for(const b of new Set(hs.map(x=>x.f.b))){const v=hs.filter(x=>x.f.b===b&&hoy>=x.f.d&&hoy<=x.f.h);if(v.length)v.forEach(x=>elig.set(x.n,false));else{const u=hs.filter(x=>x.f.b===b&&x.f.h<hoy).sort((p,q)=>q.f.h-p.f.h)[0];if(u&&(hoy-u.f.h)<60*864e5)elig.set(u.n,true)}}
  const out=[];for(const x of hs){if(!elig.has(x.n))continue;const ws=wb.Sheets[x.n];if(!ws||!ws['!ref'])continue;const rg=XLSX.utils.decode_range(ws['!ref']);rg.s.c=0;rg.s.r=0;
    const a=XLSX.utils.sheet_to_json(ws,{header:1,defval:'',raw:false,range:rg});let blk='',camp='';
    a.forEach((r,i)=>{const b=String(r[1]||'').trim();if(b){blk=b;camp='';return}if(!blk)return;const t=String(r[2]||'').trim();if(!t||/^\d+$/.test(t))return;if(!t.includes('$')){camp=t;return}
      out.push({id:'P'+out.length,b:x.f.b,blk,camp,t,pr:(t.match(/(\d+\s*x\s*)?\$\s*[\d.]+/i)||[''])[0],d:x.f.d.toLocaleDateString('es-CL'),h:x.f.h.toLocaleDateString('es-CL'),v:elig.get(x.n)})});}
  if(!out.length)throw 'No encontré ofertas vigentes en el archivo.';
  const tgt=new Date(hoy.getFullYear()-1,hoy.getMonth(),hoy.getDate());
  for(const b of new Set(out.map(o=>o.b))){const cand=hs.filter(x=>x.f.b===b);let c=cand.find(x=>tgt>=x.f.d&&tgt<=x.f.h);if(!c){c=cand.slice().sort((p,q)=>Math.abs(p.f.d-tgt)-Math.abs(q.f.d-tgt))[0];if(c&&Math.abs(c.f.d-tgt)>45*864e5)c=null}if(!c)continue;
    const ws=wb.Sheets[c.n];if(!ws||!ws['!ref'])continue;const rg=XLSX.utils.decode_range(ws['!ref']);rg.s.c=0;rg.s.r=0;const a=XLSX.utils.sheet_to_json(ws,{header:1,defval:'',raw:false,range:rg}),L=[];
    a.forEach(r=>{const t=String(r[2]||'').trim();if(t.includes('$'))L.push({t,pr:(t.match(/(\d+\s*x\s*)?\$\s*[\d.]+/i)||[''])[0]})});
    const lab=c.f.d.toLocaleDateString('es-CL')+' al '+c.f.h.toLocaleDateString('es-CL');
    out.filter(o=>o.b===b).forEach(o=>{const m=matchPrev(o.t,L);o.pl=lab;if(m){o.pa=m.pr;o.pt=m.t}})}
  return out}

/* ---------- carga del día: bajadas crudas, maestro y SAP ---------- */
const sx=v=>String(v??'').trim();
function pMaestro(wb){const t=hoja(wb,['EAN','CATEGORIA'],null,['SKU ANDINA','CODIGO ANDINA']);if(!t)return null;
  const one=(...k)=>{for(const x of k){const i=t.h.indexOf(H(x));if(i>=0)return i}return -1};
  const iS=one('SKU ANDINA','CODIGO ANDINA'),iE=one('EAN'),iD=one('PRODUCTO','DESCRIPCION'),iC=one('CATEGORIA'),iU=one('SUBCATEGORIA','SUB CATEGORIA'),m={};
  for(const r of t.rows){const k=nz(r[iS]),e=nz(r[iE]);if(!k||!e||m[k])continue;m[k]={e,d:sx(r[iD]),c:sx(r[iC]).toUpperCase(),s:sx(r[iU]).toUpperCase()}}
  return Object.keys(m).length?m:null}
/* formatos de bajada cruda por cadena */
const CRUDOS=[
  {cad:'WM',n:'Walmart',need:['NRO SALA WM','SKU ANDINA','STOCK','TRANSITOS'],map:(t,g)=>t.rows.map(r=>({cod:sx(r[g('NRO SALA WM')]),sku:nz(r[g('SKU ANDINA')]),d:sx(r[g('DESCRIPCION ANDINA')]),c:sx(r[g('SUBCATEGORIA')]),st:N(r[g('STOCK')]),tr:N(r[g('TRANSITOS')]),mn:null}))},
  {cad:'CENCO',n:'Cencosud',need:['DESCRIPCION SALA','SKU DESCRIPCION','STOCK'],map:(t,g)=>t.rows.map(r=>{const sd=sx(r[g('SKU DESCRIPCION')]),m=sd.match(/^\s*(\d+)\s*-\s*(.*)$/);return{cod:(sx(r[g('DESCRIPCION SALA')]).match(/^\s*([A-Z]?\d+)/i)||['',''])[1],sku:m?m[1]:'',d:m?m[2]:sd,c:'',st:N(r[g('STOCK')]),tr:N(r[g('TRANSITO')]),mn:N(r[g('MIN PRES')])}})},
  {cad:'SMU',n:'SMU',need:['CENTRO','SKU ANDINA','SUMA DE STOCK_SINTRANSITO'],map:(t,g)=>t.rows.map(r=>({cod:sx(r[g('CENTRO')]),sku:nz(r[g('SKU ANDINA')]),d:sx(r[g('DESMATERIAL')]),c:sx(r[g('CAT ANDINA')]),st:N(r[g('SUMA DE STOCK_SINTRANSITO')]),tr:N(r[g('SUMA DE STOCK_ENTRANSITO')]),mn:N(r[g('SUMA DE MINIMO_PRESENTACION')])}))},
  {cad:'TOTTUS',n:'Tottus',need:['COD LOCALFISICO','SKU ANDINA','STOCK SALA'],map:(t,g)=>t.rows.map(r=>({cod:sx(r[g('COD LOCALFISICO')]),sku:nz(r[g('SKU ANDINA')]),d:sx(r[g('DESC SKU')]),c:sx(r[g('CATEGORIA ANDINA')]),st:N(r[g('STOCK SALA')]),tr:N(r[g('ON ORDER.')]),mn:N(r[g('MIN PRESENT')])}))}];
function pCrudo(wb){const out=[];for(const f of CRUDOS){const t=hoja(wb,f.need);if(!t)continue;const g=k=>t.h.indexOf(H(k));const keys=new Set((S.base||[]).map(s=>s.k)),M=S.mae||{};let sinE=0;
    const rows=f.map(t,g).filter(x=>x.cod&&(x.sku||x.d)&&keys.has(f.cad+'|'+String(x.cod).replace(/\.0+$/,'').toUpperCase())).map(x=>{const m=M[x.sku];if(!m)sinE++;
      return{k:f.cad+'|'+String(x.cod).replace(/\.0+$/,'').toUpperCase(),e:m?m.e:'',sku:x.sku,d:x.d||(m&&m.d)||'',c:(m&&m.c)||H(x.c)||'SIN CATEGORÍA',s:(m&&m.s)||'',st:x.st,tr:x.tr,mn:x.mn}});
    out.push({cad:f.cad,n:f.n,rows,sinE,salas:new Set(rows.map(r=>r.k)).size})}return out.length?out:null}
const dISO=v=>{if(v instanceof Date)return v.getFullYear()+'-'+String(v.getMonth()+1).padStart(2,'0')+'-'+String(v.getDate()).padStart(2,'0');const s=sx(v),m=s.match(/(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})/);if(m)return(m[3].length===2?'20'+m[3]:m[3])+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');if(/^\d{5}$/.test(s)){const d=new Date(Date.UTC(1899,11,30)+(+s)*864e5);return d.toISOString().slice(0,10)}return ''};
function pSAP(wb){const need=['SOLICITANTE','MATERIAL','FE.PREFER.ENTREGA'];let t=wb.SheetNames.includes('Data')?hoja(wb,need,'Data'):null;if(!t)for(const n of wb.SheetNames){const u=hoja(wb,need,n);if(u&&(!t||u.rows.length>t.rows.length))t=u}if(!t)return null;const g=k=>t.h.indexOf(H(k));
  const c1=new Map((S.base||[]).filter(s=>s.c1).map(s=>[nz(s.c1),s.k]));if(!c1.size)throw 'Para leer el SAP vuelve a cargar primero la Base de salas (se agregó el N° de cliente).';
  const iT=t.h.findIndex(h=>/^N.? DE TRANSPORTE$/.test(h)),out=[];
  for(const r of t.rows){const k=c1.get(nz(r[g('SOLICITANTE')]));if(!k)continue;const ent=dISO(r[g('FE.PREFER.ENTREGA')]);if(!ent)continue;
    out.push({k,sku:nz(r[g('MATERIAL')]),ent,tr:/\d{5,}/.test(sx(iT>=0?r[iT]:'')),rej:sx(r[g('MOTIVO DE RECHAZO')]).replace(/^ADP:\s*/,''),todo:/TODO RECHAZ/.test(H(r[g('ESTADO GLOBAL RECHAZO')])),q:N(r[g('CANTIDAD DE PEDIDO')])})}
  return out}
/* estado del pedido Andina para un quiebre */
function pedidoDe(x){if(!S.sap)return null;const hoy=hoyISO(),ls=S.sap.filter(p=>p.k===x.k&&p.sku===x.sku);
  const fut=ls.filter(p=>p.ent>=hoy&&!p.todo).sort((a,b)=>a.ent.localeCompare(b.ent));const fm=s=>s.slice(8,10)+'-'+s.slice(5,7);
  if(fut.length){const p=fut[0];return p.tr?{t:'tr',c:'t-grn',n:`🚚 Llega ${fm(p.ent)} · con transporte`}:{t:'pp',c:'t-blu',n:`🕓 Pedido ${fm(p.ent)} · sin transporte aún`}}
  const rj=ls.filter(p=>p.todo||p.rej).sort((a,b)=>b.ent.localeCompare(a.ent))[0];if(rj)return{t:'rj',c:'t-red',n:`⛔ Rechazado ${fm(rj.ent)}${rj.rej?': '+rj.rej:''}`};
  return{t:'sp',c:'t-amb',n:'❗ Sin pedido'}}
async function cargarDia(files){const m=$('#msgD'),res=[];m.className='msg';
  const arr=[...files].sort((a,b)=>/maestro/i.test(b.name)-/maestro/i.test(a.name)||/base.?salas/i.test(b.name)-/base.?salas/i.test(a.name));
  const nuevos={};let err=[];
  for(const f of arr){m.textContent=`Leyendo ${f.name}…`;await new Promise(r=>setTimeout(r,30));
    try{const wb=await leer(f);let x;
      if((x=pMaestro(wb))&&!hoja(wb,['STOCK'])){S.mae=x;await guardar('mae');res.push(`📚 Maestro: ${Object.keys(x).length} productos`);continue}
      if(hoja(wb,['NUMERO DE LOCAL','NOMBRE LOCAL','CADENA','SUPERVISOR'])){S.base=pBase(wb);await guardar('base');res.push(`🏬 Base: ${S.base.length} salas`);continue}
      if((x=pSAP(wb))){S.sap=x;S.sapF=f.name;await guardar('sap');await guardar('sapF');res.push(`🚚 SAP: ${x.length} líneas de pedido`);continue}
      if(['WM','CENCO','TOTTUS','SMU'].some(n=>wb.SheetNames.map(H).includes(n))&&hoja(wb,['EAN','STOCK'])){S.stock=pStock(wb);S.stockF=f.name;S.stockI={};await guardar('stock');await guardar('stockF');await guardar('stockI');res.push(`📦 Stock consolidado: ${S.stock.length} filas`);continue}
      if((x=pCrudo(wb))){if(!S.base)throw 'Carga primero la Base de salas.';if(!S.mae)throw 'Carga primero el Maestro de productos (MAESTRO_SALA360).';
        for(const y of x){if(nuevos[y.cad]&&nuevos[y.cad].lm>f.lastModified){res.push(`↩ ${y.n} de ${f.name}: ignorado, hay un archivo más nuevo`);continue}if(nuevos[y.cad])res.push(`↩ ${y.n}: se usa ${f.name} por ser el más nuevo`);nuevos[y.cad]={rows:y.rows,lm:f.lastModified};S.stockI=S.stockI||{};S.stockI[y.cad]={f:f.name,fecha:hoyCL(),n:y.rows.length,salas:y.salas,sinE:y.sinE};res.push(`📦 ${y.n}: ${y.salas} salas · ${y.rows.length} productos${y.sinE?` · ${y.sinE} sin EAN`:''}`)}continue}
      if(hoja(wb,['CADENA','COD_LOCAL','PROVEEDOR','TIPO_EXHIBICION'])){S.exh=pExh(wb);await guardar('exh');res.push(`🧱 Exhibiciones: ${S.exh.length}`);continue}
      if(wb.SheetNames.filter(n=>fechaSheet(n)).length>2){S.promo=pPromo(wb);await guardar('promo');res.push(`🏷 Promociones: ${S.promo.length}`);continue}
      err.push(`${f.name}: no reconocí el formato`)}catch(e){err.push(`${f.name}: ${e.message||e}`)}}
  const cads=Object.keys(nuevos);if(cads.length){S.stock=(S.stock||[]).filter(r=>!cads.includes(r.k.split('|')[0])).concat(...cads.map(c=>nuevos[c].rows));S.stockF='Carga del día '+hoyCL();await guardar('stock');await guardar('stockF');await guardar('stockI')}
  render();const m2=$('#msgD');if(!m2)return;m2.className='msg'+(err.length?' err':'');m2.innerHTML=res.map(esc).join('<br>')+(err.length?'<br>⚠ '+err.map(esc).join('<br>⚠ '):'')}
