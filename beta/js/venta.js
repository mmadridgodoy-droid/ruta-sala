/* ---------- venta del mes (sell out diario) ---------- */
let fv={mes:'',sala:'',cat:'',cero:false};
const MESES=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const mesNom=m=>MESES[+m.slice(5,7)-1]+' '+m.slice(0,4);
const mesOk=m=>{const M=(S.venta||{})[m];if(!M)return false;const d=new Date(+m.slice(0,4),+m.slice(5,7),0).getDate();return +M.fin.slice(8,10)>=d};
const dCL=f=>f?f.slice(8,10)+'-'+f.slice(5,7):'';
const fISOv=v=>{if(v instanceof Date&&!isNaN(v))return v.getFullYear()+'-'+String(v.getMonth()+1).padStart(2,'0')+'-'+String(v.getDate()).padStart(2,'0');
  if(typeof v==='number'&&v>30000&&v<80000){const d=new Date(Math.round((v-25569)*864e5));return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0')}
  const s=String(v??'').trim();let m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return m[1]+'-'+m[2]+'-'+m[3];m=s.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/);return m?m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'):''};
const eK=e=>String(e??'').trim().replace(/\.0+$/,'').replace(/^0+/,'');
const $M=v=>'$'+Math.round(v||0).toLocaleString('es-CL');
const $MM=v=>Math.abs(v)>=1e6?'$'+(v/1e6).toLocaleString('es-CL',{maximumFractionDigits:Math.abs(v)>=1e8?0:1})+' M':$M(v);
const catLab=c=>c.replace(/^ANDINA · /,'');
function pVenta(wb,base){const t=hoja(wb,['FECHA','CODIGO DE SALA','CODIGO DE PRODUCTO','SUMA - VENTA ($)']);if(!t)return null;
  if(!base)throw 'Carga primero la Base de salas.';
  const g=k=>t.h.indexOf(H(k)),iF=g('FECHA'),iS=g('CODIGO DE SALA'),iN=g('NOMBRE TIENDA'),iFa=g('FABRICANTE'),iC=g('CATEGORIA'),iSu=g('SUB CATEGORIA'),iP=g('CODIGO DE PRODUCTO'),iD=g('NOMBRE PRODUCTO'),iV=g('SUMA - VENTA ($)');
  const c1=new Map(base.flatMap(s=>[s.c1,s.c1n].filter(Boolean).map(c=>[eK(c),s.k]))),meses={},sin=new Set();
  for(const r of t.rows){const f=fISOv(r[iF]);if(!f)continue;const sc=eK(r[iS]),k=c1.get(sc);if(!k){if(sc)sin.add(String(r[iN]??sc).trim());continue}
    const e=eK(r[iP]);if(!e)continue;const m=f.slice(0,7),M=meses[m]||(meses[m]={ini:f,fin:f,p:{},v:{}});if(f<M.ini)M.ini=f;if(f>M.fin)M.fin=f;
    if(!M.p[e])M.p[e]=[String(r[iD]??'').trim(),String(r[iC]??'').trim().toUpperCase()||'SIN CATEGORÍA',String(r[iSu]??'').trim(),String(r[iFa]??'').trim()];
    const key=k+'\t'+e;M.v[key]=(M.v[key]||0)+(N(r[iV])||0)}
  return{meses,sin:[...sin]}}
let maeEC={n:-1};
function maeE(){const m=S.mae||{},n=Object.keys(m).length;if(maeEC.n!==n){const x=new Map();for(const k in m){const r=m[k];if(r&&r.e)x.set(eK(r.e),r)}maeEC={n,x}}return maeEC.x}
function infoV(e,p){const r=maeE().get(e);const f=H(p[3]),fc=H(p[1]);const g=r?gStock({c:r.c,s:r.s}):gStock({c:['ABI','CAPEL','VSR','GUALLARAUCO'].includes(f)?f:/AGUA/.test(fc)?'AGUAS':/VEGETAL/.test(fc)?'JUGOS':/LICOR|PISCO/.test(fc)?'CAPEL':/CERVEZA/.test(fc)?'ABI':/VINO/.test(fc)?'VSR':fc,s:p[2]});
  return{d:r&&r.d?r.d:p[0],c:gLab(g),s:r&&r.s?r.s:(p[2]&&H(p[2])!==fc?p[2].toUpperCase():''),fa:g.e==='ANDINA'?(f==='GUALLARAUCO'?'GUALLARAUCO':'ANDINA'):g.e,mae:!!r}}
function stockMap(k){const m=new Map();for(const r of S.stock||[])if(r.k===k)m.set(eK(r.e),r);return m}
function listaVenta(M){const sala=fv.sala,rows=[],agg=new Map(),salas=new Set();
  for(const key in M.v){const [k,e]=key.split('\t');salas.add(k);if(sala&&k!==sala)continue;const v=M.v[key];
    let a=agg.get(e);if(!a){const p=M.p[e]||['','','',''];a={e,...infoV(e,p),v:0,n:0,n0:0};agg.set(e,a)}a.v+=v;a.n++;if(!(v>0))a.n0++}
  const sm=sala?stockMap(sala):null;
  for(const a of agg.values()){if(sm){const r=sm.get(a.e);a.st=r?r.st:null;a.tr=r?r.tr:null}rows.push(a)}
  const catT={};rows.forEach(r=>catT[r.c]=(catT[r.c]||0)+Math.max(r.v,0));
  const cats=Object.keys(catT).sort((a,b)=>catT[b]-catT[a]||a.localeCompare(b));
  let L=rows.filter(r=>(!fv.cat||r.c===fv.cat));const tot=L.reduce((s,r)=>s+r.v,0),n0=L.filter(r=>sala?!(r.v>0):r.n0>0).length;
  if(fv.cero)L=L.filter(r=>sala?!(r.v>0):!(r.v>0)||r.n0>0);
  L.sort(fv.cero?(sala?(a,b)=>((b.st||0)>0)-((a.st||0)>0)||(b.st||0)-(a.st||0):(a,b)=>(!(b.v>0))-(!(a.v>0))||b.n0-a.n0||a.v-b.v):(a,b)=>b.v-a.v);
  L.forEach(r=>r.pc=catT[r.c]?r.v/catT[r.c]:0);
  return{L,cats,catT,tot,n0,salas:[...salas],nP:rows.filter(r=>!fv.cat||r.c===fv.cat).length}}
function vVenta(){const VT=S.venta||{},ms=Object.keys(VT).sort().reverse();
  if(!ms.length)return `<div class="card"><p class="eyebrow">Venta del mes</p><h2>📈 Qué se vende más</h2><p class="mut">Carga en <b>Datos</b> el archivo de venta diaria (Venta_diaria_…xlsx), junto con las bajadas de stock. La app arma el ranking por categoría, de mayor a menor, y marca los productos con venta cero.</p><button class="btn blk" data-go="datos">⚙️ Ir a Datos</button></div>`;
  if(!VT[fv.mes])fv.mes=ms[0];const M=VT[fv.mes],R=listaVenta(M),enC=fv.mes===hoyISO().slice(0,7);
  if(fv.sala&&!R.salas.includes(fv.sala)){fv.sala='';return vVenta()}
  if(fv.cat&&!R.cats.includes(fv.cat))fv.cat='';
  const bs=new Map((S.base||[]).map(s=>[s.k,s])),salasO=R.salas.map(k=>bs.get(k)).filter(Boolean).sort((a,b)=>a.n.localeCompare(b.n));
  const sala=fv.sala?bs.get(fv.sala):null,MAX=400,L=R.L.slice(0,MAX),off=R.L.length-L.length;
  const fila=(r,i)=>{const z=!(r.v>0);let tag='';
    if(sala&&z)tag=(r.st||0)>0?'<span class="tag t-red">Sin venta con stock</span> ':r.st==null?'<span class="tag t-gry">Sin venta · sin dato de stock</span> ':'<span class="tag t-amb">Sin venta · sin stock</span> ';
    else if(!sala&&r.n0)tag=`<span class="tag ${z?'t-red':'t-gry'}">${z?'Sin venta en la zona':`Sin venta en ${r.n0} de ${r.n} salas`}</span> `;
    return `<div class="it ${z?'qb':'pend'}"><div>${tag}<b><span class="mut" style="font-weight:700">${fv.cero?'':i+1+'. '}</span>${esc(r.d)}</b><div class="m">${esc(catLab(r.c))}${r.s?' · '+esc(r.s):''} · EAN ${esc(r.e)}${r.mae?'':' · <span title="No está en el Maestro">ⓘ</span>'}</div></div>
     <div class="num"><div class="sv"><span>Venta</span><b style="${z?'color:var(--red)':''}">${$M(r.v)}</b></div><div class="sv"><span>% categ.</span><b>${(Math.round(r.pc*1000)/10).toLocaleString('es-CL')}%</b></div>${sala?`<div class="sv"><span>Stock</span><b>${r.st==null?'—':f1(r.st)}</b></div>`:`<div class="sv"><span>Salas</span><b>${r.n-r.n0}/${r.n}</b></div>`}</div></div>`};
  return `<div class="card"><p class="eyebrow">Venta del mes · sell out</p><h2>📈 ${esc(mesNom(fv.mes))}</h2>
    <div class="chips">${ms.map(m=>`<button class="chip${m===fv.mes?' on':''}" data-vmes="${m}">${m===hoyISO().slice(0,7)?'Mes en curso':mesOk(m)?'Cierre':'Mes anterior (incompleto)'} · ${esc(mesNom(m))}</button>`).join('')}</div>
    <p class="mut" style="margin:6px 0 10px">Del ${dCL(M.ini)} al ${dCL(M.fin)}${enC?' · se actualiza con cada carga':mesOk(fv.mes)?' · mes cerrado':' · ⚠ faltan días: carga el archivo con el mes completo y se reemplaza'}</p>
    <select id="selVS" aria-label="Sala" style="margin-bottom:10px"><option value="">🌎 Toda mi zona (${R.salas.length} salas)</option>${salasO.map(s=>`<option value="${esc(s.k)}"${s.k===fv.sala?' selected':''}>${esc(s.n)} · ${esc(s.cadn)}</option>`).join('')}</select>
    <div class="kpis"><div class="kpi" style="grid-column:1/-1"><b>${$M(R.tot)}</b><span>venta ${fv.cat?esc(catLab(fv.cat).toLowerCase()):'total'}${sala?' · '+esc(sala.n):' · toda mi zona'}</span></div><div class="kpi"><b>${R.nP}</b><span>productos</span></div><div class="kpi"><b style="color:var(--red)">${R.n0}</b><span>${sala?'con venta cero':'con venta cero en alguna sala'}</span></div><div class="kpi"><b>${R.catT&&fv.cat?(Math.round(1000*R.catT[fv.cat]/Object.values(R.catT).reduce((a,b)=>a+b,0))/10).toLocaleString('es-CL')+'%':R.cats.length}</b><span>${fv.cat?'peso de la categoría':'categorías'}</span></div></div></div>
   <div class="card"><div class="chips" style="flex-wrap:wrap;overflow:visible"><button class="chip${!fv.cat?' on':''}" data-vcat="">Todas</button>${R.cats.map(c=>`<button class="chip${c===fv.cat?' on':''}" data-vcat="${esc(c)}">${esc(catLab(c))} · ${$MM(R.catT[c])}</button>`).join('')}</div>
    <div class="row" style="margin:10px 0;gap:8px;flex-wrap:wrap"><button class="chip${fv.cero?' on':''}" data-vcero="1">${fv.cero?'☑':'☐'} Solo venta cero</button><button class="btn sm" id="btnVX">⬇ Excel</button><button class="btn sm" id="btnVT">🏆 Top 20</button><button class="btn sm" id="btnVI">📸 Imágenes</button></div>
    <div class="msg" id="msgVV"></div>
    <div class="list">${L.map(fila).join('')||'<div class="empty">Nada en este filtro.</div>'}${off?`<div class="empty">Se muestran ${MAX} de ${R.L.length}. Baja el Excel para ver todos.</div>`:''}</div></div>`}
function bajarVenta(){const M=(S.venta||{})[fv.mes],m=document.getElementById('msgVV');if(!M)return;const cat0=fv.cat,R=listaVenta(M),sala=fv.sala?(S.base||[]).find(s=>s.k===fv.sala):null;
  const hd=['#','CATEGORIA','SUBCATEGORIA','EMPRESA','EAN','PRODUCTO','VENTA $','% CATEGORIA',sala?'STOCK':'SALAS CON VENTA',sala?'TRANSITO':'SALAS SIN VENTA'];
  const fx=L=>L.map((r,i)=>[i+1,catLab(r.c),r.s,r.fa,eanN(r.e),r.d,Math.round(r.v),r.pc,sala?(r.st??''):r.n-r.n0,sala?(r.tr??''):r.n0]);
  const wb=XLSX.utils.book_new(),cw=[5,16,18,12,15,42,12,11,10,10];XLSX.utils.book_append_sheet(wb,xHoja([hd,...fx(R.L)],cw,[7]),(cat0||'Todas').replace(/[\\\/?*\[\]:]/g,'').slice(0,31));
  if(!cat0)for(const c of R.cats){fv.cat=c;const Rc=listaVenta(M);XLSX.utils.book_append_sheet(wb,xHoja([hd,...fx(Rc.L)],cw,[7]),catLab(c).replace(/[\\\/?*\[\]:]/g,'').slice(0,31))}
  fv.cat=cat0;const nom=`Venta_${fv.mes}_${sala?sala.cod:'zona'}${cat0?'_'+catLab(cat0).replace(/[^\wÁÉÍÓÚÑ]+/g,'_').slice(0,20):''}${fv.cero?'_venta_cero':''}.xlsx`;
  try{XLSX.writeFile(wb,nom);if(m){m.className='msg';m.textContent=`✓ ${R.L.length} productos${cat0?'':' · una hoja por categoría'}`}}catch(e){if(m){m.className='msg err';m.textContent='No se pudo descargar.'}}}
async function imagenVenta(top){const M=(S.venta||{})[fv.mes],m=document.getElementById('msgVV');if(!M)return;const R=listaVenta(M),sala=fv.sala?(S.base||[]).find(s=>s.k===fv.sala):null;
  if(!R.L.length){if(m){m.className='msg';m.textContent='No hay productos en esta vista.'}return}
  const PP=top?20:25,all=R.L.slice(0,top?20:200),pags=[];for(let i=0;i<all.length;i+=PP)pags.push(all.slice(i,i+PP));
  const W=1080,P=44,RH=118,HH=top?330:250,files=[],base=`Venta_${fv.mes}_${sala?sala.cod:'zona'}${fv.cat?'_'+catLab(fv.cat).replace(/[^\wÁÉÍÓÚÑ]+/g,'_').slice(0,16):''}${top?'_top20':''}`;
  for(let pi=0;pi<pags.length;pi++){const rows=pags[pi],Hh=HH+rows.length*RH+80,cv=document.createElement('canvas');cv.width=W;cv.height=Hh;const x=cv.getContext('2d');
    const fit=(t,w)=>{t=String(t||'');while(t.length>3&&x.measureText(t).width>w)t=t.slice(0,-2);return t};
    x.fillStyle='#F3F5F8';x.fillRect(0,0,W,Hh);x.fillStyle='#0E1B2E';x.fillRect(0,0,W,HH-50);x.fillStyle='#E4002B';x.fillRect(P,34,80,80);x.fillStyle='#fff';x.font='900 32px Arial';x.textAlign='center';x.fillText('360',P+40,86);x.textAlign='left';
    x.font='800 44px Arial';x.fillText(fit(sala?sala.n:'Toda mi zona',W-P*2-110),P+104,72);x.font='500 30px Arial';x.fillStyle='rgba(255,255,255,.85)';
    x.fillText(fit(`${top?'Top 20 · ':''}${fv.cat?catLab(fv.cat):'Todas las categorías'}${fv.cero?' · venta cero':''} · ${mesNom(fv.mes)} (${dCL(M.ini)} al ${dCL(M.fin)})`,W-P*2-110),P+104,114);
    if(top){x.font='800 40px Arial';x.fillStyle='#fff';x.fillText($M(R.tot),P,196);x.font='400 24px Arial';x.fillStyle='rgba(255,255,255,.7)';x.fillText('venta',P,228);
      const pc=fv.cat?(Math.round(1000*R.catT[fv.cat]/Object.values(R.catT).reduce((a,b)=>a+b,0))/10).toLocaleString('es-CL')+'%':String(R.nP);x.font='800 40px Arial';x.fillStyle='#fff';x.fillText(pc,P+380,196);x.font='400 24px Arial';x.fillStyle='rgba(255,255,255,.7)';x.fillText(fv.cat?'peso de la categoría':'productos',P+380,228);
      x.font='800 40px Arial';x.fillStyle='#FF8A9B';x.fillText(String(R.n0),P+720,196);x.font='400 24px Arial';x.fillStyle='rgba(255,255,255,.7)';x.fillText('con venta cero',P+720,228)}
    else if(pags.length>1){x.textAlign='right';x.font='700 28px Arial';x.fillStyle='#fff';x.fillText(`${pi+1} de ${pags.length}`,W-P,186);x.textAlign='left'}
    x.fillStyle='#0E1B2E';x.font='800 26px Arial';x.fillText('PRODUCTO',P,HH-14);x.textAlign='right';x.fillText('VENTA',W-P-190,HH-14);x.fillText(sala?'STOCK':'SALAS',W-P,HH-14);x.textAlign='left';
    rows.forEach((r,i)=>{const n=pi*PP+i+1,y=HH+i*RH,z=!(r.v>0);x.fillStyle=i%2?'#fff':'#F9FAFC';x.fillRect(P-18,y+6,W-2*P+36,RH-6);x.fillStyle=z?'#E4002B':(!sala&&r.n0)?'#C98A00':'#169B62';x.fillRect(P-18,y+6,10,RH-6);
      x.fillStyle='#16202E';x.font='800 36px Arial';x.fillText(fit(`${fv.cero?'':n+'. '}${r.d}`,W-2*P-430),P+8,y+56);x.fillStyle='#55627A';x.font='500 27px Arial';
      x.fillText(fit(`${catLab(r.c)}${r.s?' · '+r.s:''} · ${(Math.round(r.pc*1000)/10).toLocaleString('es-CL')}%`,W-2*P-430),P+8,y+96);
      x.textAlign='right';x.font='800 36px Arial';x.fillStyle=z?'#E4002B':'#16202E';x.fillText($M(r.v),W-P-190,y+72);x.fillStyle=sala&&r.st==null?'#9AA5B5':sala&&r.st<=0?'#E4002B':'#16202E';x.fillText(sala?(r.st==null?'—':String(r.st)):`${r.n-r.n0}/${r.n}`,W-P,y+72);x.textAlign='left'});
    x.fillStyle='#66748A';x.font='400 24px Arial';x.fillText(`Sala 360 · ${new Date().toLocaleString('es-CL')}${!top&&R.L.length>all.length&&pi===pags.length-1?` · ${all.length} de ${R.L.length} productos`:''}`,P,Hh-30);
    const blob=await new Promise(res=>cv.toBlob(res,'image/png'));files.push(new File([blob],`${base}${pags.length>1?'_'+(pi+1):''}.png`,{type:'image/png'}))}
  try{if(navigator.canShare&&navigator.canShare({files})){await navigator.share({files,title:base});if(m){m.className='msg';m.textContent=`✓ ${files.length} imagen${files.length>1?'es':''} lista${files.length>1?'s':''} para compartir.`}return}}catch(e){if(e&&e.name==='AbortError')return}
  for(const f of files){const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();a.remove();await new Promise(r=>setTimeout(r,300))}
  if(m){m.className='msg';m.textContent=`✓ ${files.length} imagen${files.length>1?'es':''} descargada${files.length>1?'s':''}.`}}
let topVC={k:''};
function topVenta(k,e){const VT=S.venta||{},ms=Object.keys(VT).sort().reverse();if(!ms.length||!k)return 0;const M=VT[ms[0]],key=k+'|'+ms[0]+'|'+M.fin+'|'+Object.keys(M.v).length;
  if(topVC.k!==key){const a=[];for(const kk in M.v){const [s,ee]=kk.split('\t');if(s===k&&M.v[kk]>0)a.push([ee,M.v[kk]])}a.sort((x,y)=>y[1]-x[1]);topVC={k:key,m:new Map(a.slice(0,30).map((x,i)=>[x[0],i+1]))}}
  return topVC.m.get(eK(e))||0}
