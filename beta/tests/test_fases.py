"""Pruebas Fases 2-6 de Sala 360 Beta (servidor http sirviendo /tmp/site en :8765)."""
import json, sys, openpyxl
from playwright.sync_api import sync_playwright
U='/mnt/user-data/uploads/'
BASE=U+'ed536510-Base_salas_2026_OK.xlsx'; MAE='/home/claude/maestro/MAESTRO_SALA360.xlsx'
WM=U+'ca1ae952-Bajada_walmart_14.12.xlsx'; CEN=U+'fc8e9817-bajada__cenco_14.12.xlsx'; SAP=U+'5195a3b4-sap_12.12.xlsx'
EXH='/home/claude/datos360/3_EXHIBICIONES_DIC_III_IV.xlsx'; PRO='/home/claude/datos360/4_Promociones_de_SPMK_Final.xlsx'
R=[]
def ok(n,c,info=''): R.append((n,bool(c),info)); print(('OK  ' if c else 'FAIL'),n,info)
W="window.__s360"
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},accept_downloads=True); errs=[]
    pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8765/ruta-sala/beta/'); pg.wait_for_timeout(1500)
    # Fase 2: carga del día con bajadas crudas
    pg.click('[data-v=datos]')
    with pg.expect_file_chooser() as fc: pg.click('#btnDia')
    fc.value.set_files([MAE,BASE,WM,CEN,SAP,EXH,PRO]); pg.wait_for_function("/🏷 Promociones:|no reconocí/.test((document.querySelector('#msgD')||{}).innerText||'')",timeout=180000)
    msg=pg.inner_text('#msgD'); print(msg)
    q=pg.evaluate(W+".calidad()")
    wm=[x for x in q if x['c']=='WM'][0]; ce=[x for x in q if x['c']=='CENCO'][0]
    ok('Fecha de datos leída del nombre (Walmart 14-12)',wm['fISO'].endswith('-12-14'),wm['fISO'])
    ok('Fecha Cencosud 14-12',ce['fISO'].endswith('-12-14'),ce['fISO'])
    ok('SAP con fecha 12-12 y antigüedad',pg.evaluate(W+".S.sapI.fISO").endswith('-12-12'))
    ok('Aviso de datos viejos en el mensaje',('días' in msg) or ('ayer' in msg),'')
    ok('Calidad informa salas sin datos por cadena',all('salasBase' in x for x in q),str([(x['n'],x['salasCon'],x['salasBase']) for x in q]))
    ok('fechaArch reconoce formatos',pg.evaluate(W+".fechaArch('Planilla_stock_SMU_14-12.xlsx')").endswith('-12-14') and pg.evaluate(W+".fechaArch('sap_12.12.xlsx')").endswith('-12-12') and pg.evaluate(W+".fechaArch('67ee08af-Planilla.xlsx',0)")=='' )
    ok('Pantalla Datos muestra fecha por cadena',pg.locator('text=14-12').count()>0)
    # carga atómica: un archivo malo no rompe nada
    n0=pg.evaluate("("+W+".S.stock||[]).length")
    open('/tmp/malo.xlsx','wb').write(b'no es excel')
    with pg.expect_file_chooser() as fc: pg.click('#btnDia')
    fc.value.set_files(['/tmp/malo.xlsx']); pg.wait_for_timeout(1500)
    ok('Archivo malo no altera lo cargado',pg.evaluate("("+W+".S.stock||[]).length")==n0 and 'malo.xlsx' in pg.inner_text('#msgD'))
    # Hoy
    pg.click('[data-v=hoy]'); pg.wait_for_timeout(300)
    ok('Hoy avisa stock antiguo',pg.locator('text=Datos antiguos').count()>0)
    sala=pg.evaluate("(()=>{const s=window.__s360;const l=s.S.base.filter(x=>x.cad==='WM');for(const x of l){if(s.puntaje(x).q.length>2)return x.k}return l[0].k})()")
    pg.click(f'[data-sala="{sala}"]'); pg.wait_for_timeout(400)
    ok('Visita muestra la fecha del stock',pg.locator('.vhead .tag').count()>0)
    # Fase 3: quiebres
    pg.click('[data-qe] >> nth=0'); pg.wait_for_timeout(200)
    vq=pg.evaluate("Object.values(window.__s360.visita('%s').q)"%sala)
    ok('Acción de quiebre guarda estado, responsable y plazo',vq and vq[0].get('est') and vq[0].get('resp') and vq[0].get('plazo'),json.dumps(vq[:1]))
    pg.fill('[data-qf$="|com"] >> nth=0','Jefe avisado'); pg.locator('[data-qf$="|com"] >> nth=0').dispatch_event('change')
    pg.select_option('[data-qsel] >> nth=1','rs'); pg.wait_for_timeout(200)
    r=pg.evaluate("(()=>{const s=window.__s360,v=s.visita('%s'),q=s.puntaje(s.S.base.find(x=>x.k==='%s'),v).q;let a=0,g=0,re=0;q.forEach(x=>{const c=s.qClase(v.q[x.id]);a+=c.acc;g+=c.gest;re+=c.res});return{a,g,re}})()"%(sala,sala))
    ok('Clasifica accionado / gestionado / resuelto',r['a']==2 and r['re']==1 and r['g']==2,str(r))
    ok('Comentario guardado',any(x.get('com')=='Jefe avisado' for x in pg.evaluate("Object.values(window.__s360.visita('%s').q)"%sala)))
    # NSS
    pg.click('[data-paso="3"]'); pg.wait_for_timeout(200)
    pg.fill('[data-nssi="COLAS|t"]','40'); pg.locator('[data-nssi="COLAS|t"]').dispatch_event('change'); pg.wait_for_timeout(150)
    pg.fill('[data-nssi="COLAS|n"]','18'); pg.locator('[data-nssi="COLAS|n"]').dispatch_event('change'); pg.wait_for_timeout(150)
    pg.click('[data-nss="AGUAS|t|1"]'); pg.click('[data-nss="AGUAS|t|1"]'); pg.click('[data-nss="AGUAS|n|1"]'); pg.wait_for_timeout(150)
    nr=pg.evaluate("window.__s360.nssRes(window.__s360.visita('%s'))"%sala)
    ok('NSS = caras nuestras / totales',nr['n']==19 and nr['t']==42 and abs(nr['pc']-19/42)<1e-9,f"{nr['n']}/{nr['t']}")
    pt0=pg.evaluate("window.__s360.puntaje(window.__s360.S.base.find(x=>x.k==='%s')).total"%sala)
    pg.fill('[data-nssi="SABORES|t"]','10'); pg.locator('[data-nssi="SABORES|t"]').dispatch_event('change'); pg.wait_for_timeout(150)
    ok('NSS no cambia el puntaje comercial',pg.evaluate("window.__s360.puntaje(window.__s360.S.base.find(x=>x.k==='%s')).total"%sala)==pt0)
    # Fase 4: acuerdos y precios
    pg.click('[data-paso="6"]'); pg.wait_for_timeout(300)
    ok('Ofertas muestran precio y oferta del año pasado a la misma fecha',pg.locator('text=Año pasado').count()>0,pg.evaluate("(window.__s360.S.promo.find(x=>x.pl)||{}).pl"))
    pg.click('[data-paso="7"]'); pg.wait_for_timeout(200)
    pg.click('[data-actpl] >> nth=0'); pg.fill('#acuIn','Liberar punta de góndola'); pg.click('#btnAcu'); pg.wait_for_timeout(150)
    pg.fill('#preProd','COCA COLA 3L'); pg.fill('#preVis','2990'); pg.fill('#preOk','2690'); pg.click('#btnPre')
    pg.fill('#bpIn','Frío ordenado por sabor'); pg.click('#btnBp'); pg.wait_for_timeout(200)
    vv=pg.evaluate("(()=>{const v=window.__s360.visita('%s');return{a:v.acu.length,p:v.pre,b:v.bp.length}})()"%sala)
    ok('Acuerdos, precios y buenas prácticas',vv['a']==2 and vv['b']==1 and vv['p'][0]['visto']=='$2.990',str(vv))
    pg.click('[data-ace="0|ok"]')
    # Fase 5: cierre, Excel, faltantes, PDF
    pg.click('[data-paso="8"]'); pg.wait_for_timeout(300)
    ok('Cierre muestra NSS separado',pg.locator('.nssh').count()==1 and '37%' in pg.inner_text('.nssh'))
    with pg.expect_download() as d: pg.click('#btnXls')
    d.value.save_as('/tmp/v.xlsx'); wb=openpyxl.load_workbook('/tmp/v.xlsx')
    ok('Excel con hojas nuevas',all(h in wb.sheetnames for h in ['Resumen','Quiebres y acciones','NSS','Acuerdos','Precios','Buenas prácticas']),str(wb.sheetnames))
    hq=[c.value for c in wb['Quiebres y acciones'][1]]
    ok('Quiebres con responsable, plazo y clasificación',all(x in hq for x in ['Responsable','Plazo','Comentario','Clasificación']))
    with pg.expect_download() as d: pg.click('[data-act="dlNF"]')
    d.value.save_as('/tmp/f.xlsx'); ok('Excel de faltantes',openpyxl.load_workbook('/tmp/f.xlsx').sheetnames==['No encontrados','Quiebres y acciones'])
    pg.evaluate("window.print=()=>{window.__printed=1}")
    pg.click('#btnPdf'); pg.wait_for_timeout(500)
    txt=pg.inner_text('#print')
    ok('Informe PDF con NSS, puntaje, quiebres, acuerdos y responsables',all(x in txt for x in ['NSS','Puntaje comercial','Quiebres y acciones','Acuerdos con la sala','Responsable','Plazo']) and pg.evaluate("window.__printed===1"))
    pg.screenshot(path='/tmp/informe.png',full_page=False)
    pg.click('#btnPrtX'); pg.click('#btnCerrar'); pg.wait_for_timeout(200)
    # seguimiento: nueva visita trae acuerdos abiertos
    pg.click('#btnNuevaV'); pg.wait_for_timeout(200)
    ac=pg.evaluate("window.__s360.visita('%s').acu"%sala)
    ok('Acuerdos abiertos pasan a la nueva visita',len(ac)==1 and ac[0]['txt']=='Liberar punta de góndola' and ac[0].get('desde'),str(ac))
    pg.click('[data-paso="1"]'); pg.wait_for_timeout(200)
    ok('Quiebres de la visita anterior marcados como repetidos',pg.locator('text=Repite desde').count()>0)
    # Historial: se abre al tocar
    pg.click('[data-v=hist]'); pg.wait_for_timeout(300); pg.click('div[data-hist] >> nth=1'); pg.wait_for_timeout(300)
    ok('Historial: la visita guardada se abre',pg.locator('[data-histpdf]').count()==1 and pg.locator('.report').count()==1)
    pg.screenshot(path='/tmp/hist.png')
    # envío a OneDrive
    pg.click('[data-v=hist]'); pg.wait_for_timeout(300)
    ok('Historial ofrece enviar visitas cerradas',pg.locator('#btnEnv').count()==1 and '(1)' in pg.inner_text('#btnEnv'))
    with pg.expect_download() as d: pg.click('#btnEnv')
    d.value.save_as('/tmp/env.xlsx'); we=openpyxl.load_workbook('/tmp/env.xlsx')
    vis=list(we['Visitas'].iter_rows(values_only=True))
    ok('Excel de envío con hojas planas',we.sheetnames==['Visitas','NSS','Quiebres','Acuerdos','Precios','Ofertas'] and len(vis)==2 and vis[0][0]=='VisitaID',str(we.sheetnames))
    ok('Fila de visita con NSS y puntaje',vis[1][10] is not None and vis[1][13] is not None,str(vis[1][:16]))
    ok('Nombre de archivo con supervisor y fecha',d.value.suggested_filename.startswith('Sala360_'),d.value.suggested_filename)
    pg.wait_for_timeout(300); ok('Visitas enviadas ya no quedan pendientes',pg.evaluate(W+".pendientesEnvio().length")==0)
    # offline
    pg.wait_for_timeout(1200); ctx.set_offline(True); pg.reload(); pg.wait_for_timeout(1500)
    ok('Abre sin internet con los archivos nuevos',pg.evaluate("typeof informe==='function'&&typeof pNSS==='function'"))
    ok('Manual disponible sin internet',pg.evaluate("fetch('docs/manual.html').then(r=>r.ok)"))
    ctx.set_offline(False)
    ok('Sin errores de JavaScript',not errs,str(errs[:3]))
    b.close()
print(f"\n{sum(1 for r in R if r[1])}/{len(R)} pruebas OK"); sys.exit(0 if all(r[1] for r in R) else 1)
