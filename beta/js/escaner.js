'use strict';
/* ---------- escáner ---------- */
let stream=null,det=null,loop=null,zx=null,trk=null,torch=false,last='',lastT=0,pend='',pendT=0;
function eanOk(c){c=String(c).replace(/\D/g,'');if(![8,12,13].includes(c.length))return false;const d=c.padStart(14,'0');let s=0;for(let i=0;i<13;i++)s+=(+d[i])*(i%2?1:3);return (10-s%10)%10===+d[13]}
const scN=x=>String(x??'').replace(/\.0+$/,'').replace(/^0+/,'');
function registrar(code){let e=nz(code);if(!e||!cur)return null;const v=visita(cur.k);if(v.fin)return{ok:false,cerrada:true,r:null};let r=stockDe(cur.k).find(x=>x.e===e);
  if(!r){const c=scN(code);if(c.length>=4){const r2=stockDe(cur.k).find(x=>x.e&&x.sc&&scN(x.sc)===c);if(r2){r=r2;e=r2.e}}}
  if(r){if(v.scan[e]){bip('dup');return{ok:true,dup:hora(v.scan[e]),r}}v.scan[e]=Date.now();guardar('visits');bip('ok');return{ok:true,r}}
  bip('bad');const otra=(S.stock||[]).find(x=>x.e===e);return{ok:false,r:otra}}
function onCode(c){const now=Date.now();if(c===last&&now-lastT<2500)return;last=c;lastT=now;const x=registrar(c);if(!x)return;
  $('#toast').innerHTML=x.cerrada?'🔒 Visita cerrada: inicia una nueva en el Cierre':x.dup?`⚠ Ya escaneado a las ${esc(x.dup)}<br><span style="opacity:.8">${esc(x.r.d)}</span>`:x.ok?`✓ ${esc(x.r.d)} <span style="opacity:.75">· stock ${f1(x.r.st)} · tránsito ${f1(x.r.tr||0)}</span>`:`✕ ${esc(nz(c))} ${x.r?'no está en esta sala: '+esc(x.r.d):'no está en el stock'}`;
  $('#toast').style.color=x.dup?'#FFD166':x.ok?'#fff':'#FF8FA3';const p=puntaje(cur);$('#scnt').textContent=`${p.sc}/${p.sk.length} encontrados`}
const zxing=()=>window.ZXing?Promise.resolve(window.ZXing):new Promise((ok,ko)=>{const s=document.createElement('script');s.src='vendor/zxing.min.js';s.onload=()=>ok(window.ZXing);s.onerror=ko;document.head.appendChild(s)});
async function extras(t){trk=t;torch=false;try{const c=t.getCapabilities?t.getCapabilities():{};if(c.focusMode&&c.focusMode.includes('continuous'))await t.applyConstraints({advanced:[{focusMode:'continuous'}]});
  $('#btnTorch').classList.toggle('hide',!c.torch);if(c.zoom&&c.zoom.max>c.zoom.min){const z=$('#zoom');z.min=c.zoom.min;z.max=Math.min(c.zoom.max,5);z.step=c.zoom.step||.1;z.value=c.zoom.min;$('#zoomRow').classList.remove('hide')}else $('#zoomRow').classList.add('hide')}catch(e){}}
async function abrirScan(){$('#scanv').classList.add('on');$('#toast').textContent='Apunta al código de barras';const p=puntaje(cur);$('#scnt').textContent=`${p.sc}/${p.sk.length} encontrados`;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){$('#toast').textContent='No hay acceso a la cámara aquí. Usa la búsqueda por código o nombre.';return}
  const cons={video:{facingMode:'environment',width:{ideal:1920},height:{ideal:1080}}};
  try{if('BarcodeDetector' in window){det=det||new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e','code_128']});stream=await navigator.mediaDevices.getUserMedia(cons);const v=$('#vid');v.srcObject=stream;await v.play();extras(stream.getVideoTracks()[0]);
      const tick=async()=>{if(!stream)return;try{const cs=await det.detect(v);if(cs.length){const c=cs[0].rawValue;if(eanOk(c))onCode(c);else{const n=Date.now();if(c===pend&&n-pendT<1500){pend='';onCode(c)}else{pend=c;pendT=n}}}}catch(e){}loop=setTimeout(tick,100)};tick()}
    else{$('#toast').textContent='Cargando lector…';const Z=await zxing();const hints=new Map();hints.set(Z.DecodeHintType.TRY_HARDER,true);hints.set(Z.DecodeHintType.POSSIBLE_FORMATS,[Z.BarcodeFormat.EAN_13,Z.BarcodeFormat.EAN_8,Z.BarcodeFormat.UPC_A,Z.BarcodeFormat.UPC_E,Z.BarcodeFormat.CODE_128]);
      zx=new Z.BrowserMultiFormatReader(hints);$('#toast').textContent='Apunta al código de barras';await zx.decodeFromConstraints(cons,$('#vid'),res=>{if(res)onCode(res.getText())});try{extras($('#vid').srcObject.getVideoTracks()[0])}catch(e){}}}
  catch(e){$('#toast').textContent='No se pudo abrir la cámara. Revisa el permiso o usa la búsqueda.'}}
function cerrarScan(){clearTimeout(loop);if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;if(zx){try{zx.reset()}catch(e){}zx=null}trk=null;$('#scanv').classList.remove('on');render(true)}

/* ---------- búsqueda por nombre y voz ---------- */
const nn=t=>String(t||'').toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/(\d)[,.](\d)/g,'$1_$2').replace(/[^A-Z0-9_]+/g,' ').trim();
function buscar(q){q=String(q||'').trim();if(!q||!cur)return;const out=$('#r2');
  if(!/[a-z]/i.test(q)){const x=registrar(q);out.innerHTML=!x?'':x.dup?`<div class="it" style="background:var(--pend);margin:0 -16px;padding:12px 16px;border-left:5px solid var(--amber)"><div><b>⚠ Ya escaneado a las ${esc(x.dup)}</b><div class="m">${esc(x.r.d)} · no se registra de nuevo</div></div></div>`:x.ok?`<div class="it found"><div><b>✓ ${esc(x.r.d)}</b><div class="m">Registrado · stock ${f1(x.r.st)} · tránsito ${f1(x.r.tr||0)}</div></div></div>`:`<div class="it"><div><b>✕ ${esc(q)}</b><div class="m">${x.r?'No está en esta sala: '+esc(x.r.d):'No está en el stock'}</div></div></div>`;const keep=out.innerHTML;render(true);if($('#r2'))$('#r2').innerHTML=keep;return}
  const tk=nn(q).split(' ').filter(t=>t.length>1||/\d/.test(t)),v=visita(cur.k);
  const sc=stockDe(cur.k).filter(r=>r.e).map(r=>{const t=' '+nn(r.d+' '+r.c+' '+r.s)+' ';return{r,n:tk.filter(k=>t.includes(k)).length}}).filter(x=>x.n>0).sort((a,b)=>b.n-a.n||(b.r.st||0)-(a.r.st||0));
  const top=sc.length?sc[0].n:0,l=sc.filter(x=>x.n===top).slice(0,20).map(x=>x.r);
  out.innerHTML=(l.length?`<p class="mut" style="margin:10px 0 0">${l.length} resultado${l.length>1?'s':''} para “${esc(q)}”</p>`:`<p class="mut" style="margin:10px 0 0">Sin resultados para “${esc(q)}”.</p>`)+l.map(r=>`<div class="it ${v.scan[r.e]?'found':''}"><div><b>${esc(r.d)}</b><div class="m">${esc(r.c)} · EAN ${esc(r.e)}</div></div><div class="num"><b>${f1(r.st)}</b><div class="m">stock</div></div><div class="acts">${v.scan[r.e]?'<span class="tag t-grn">✓ Encontrado</span>':`<button class="opt" data-sc="${esc(r.e)}" data-scv="1" data-keep="1">✓ Registrar como encontrado</button>`}</div></div>`).join('')}
let reco=null;
function voz(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){$('#r2').innerHTML='<p class="mut">Este navegador no permite dictar. Usa el micrófono del teclado.</p>';return}
  if(reco){try{reco.stop()}catch(e){}return}reco=new SR();reco.lang='es-CL';reco.interimResults=false;$('#btnVoz').textContent='⏺';
  reco.onresult=e=>{const t=e.results[0][0].transcript;$('#q2').value=t;buscar(t)};reco.onerror=e=>{$('#r2').innerHTML=`<p class="mut">No se pudo usar el micrófono (${esc(e.error)}).</p>`};reco.onend=()=>{reco=null;const b=$('#btnVoz');if(b)b.textContent='🎤'};try{reco.start()}catch(e){reco=null}}

/* ---------- fotos ---------- */
let fotoDest=null;
function comprimir(file){return new Promise((ok,ko)=>{const im=new Image(),u=URL.createObjectURL(file);im.onload=()=>{const m=900,s=Math.min(1,m/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.72))};im.onerror=ko;im.src=u})}
