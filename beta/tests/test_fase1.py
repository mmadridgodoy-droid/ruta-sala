"""Pruebas Fase 1 de Sala 360 Beta (ejecutar con un servidor http que sirva ruta-sala/ en :8765)."""
import json, sys
from playwright.sync_api import sync_playwright
U='/mnt/user-data/uploads/'
BASE=U+'ed536510-Base_salas_2026_OK.xlsx'; STOCK='/home/claude/paquete/STOCK_15.12_III_IV_region.xlsx'; MAE='/home/claude/maestro/MAESTRO_SALA360.xlsx'
R=[]
def ok(n,c,info=''): R.append((n,bool(c),info)); print(('OK  ' if c else 'FAIL'),n,info)
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},accept_downloads=True); errs=[]
    pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
    # 1) datos en la v1.4 (versión actual)
    pg.goto('http://localhost:8765/ruta-sala/sala-360.html'); pg.wait_for_timeout(800)
    with pg.expect_file_chooser() as fc: pg.click('#btnDia')
    fc.value.set_files([BASE,STOCK]); pg.wait_for_function("/Stock consolidado/.test((document.querySelector('#msgD')||{}).innerText||'')",timeout=120000)
    pg.evaluate("window.__s360.setView('hoy');window.__s360.render()"); pg.click('[data-sala="CENCO|J521"]'); pg.wait_for_timeout(300)
    pg.click('[data-qv=ok] >> nth=0'); pg.click('[data-paso="6"]'); pg.wait_for_timeout(200); pg.click('#btnCerrar'); pg.wait_for_timeout(300)
    v1=pg.evaluate("JSON.stringify(Object.keys(window.__s360.V['CENCO|J521'].q))")
    # 2) abrir la beta: migración
    pg.goto('http://localhost:8765/ruta-sala/beta/'); pg.wait_for_timeout(2500)
    st=pg.evaluate("({mig:window.__s360.S.migrado,n:window.__s360.ALLV.length,base:(window.__s360.S.base||[]).length,stock:(window.__s360.S.stock||[]).length,ids:window.__s360.ALLV.map(v=>v.id)})")
    ok('Migración trae base y stock de v1.4',st['base']>80 and st['stock']>1000,f"base={st['base']} stock={st['stock']}")
    ok('Migración trae la visita como historial',st['n']==1 and st['mig'] and st['mig']['visitas']==1,str(st['ids']))
    ok('ID de visita = cadena|local|fecha|supervisor|inicio',st['ids'] and len(st['ids'][0].split('|'))==5,st['ids'][0] if st['ids'] else '')
    # v1 sigue intacta
    pg2=ctx.new_page(); pg2.goto('http://localhost:8765/ruta-sala/sala-360.html'); pg2.wait_for_timeout(1000)
    ok('La v1.4 no se modificó',pg2.evaluate("JSON.stringify(Object.keys(window.__s360.V['CENCO|J521'].q))")==v1); pg2.close()
    # 3) visita cerrada no se modifica; nueva visita = nuevo id
    pg.evaluate("window.__s360.setView('hoy');window.__s360.render()"); pg.click('[data-sala="CENCO|J521"]'); pg.wait_for_timeout(300)
    closed=pg.evaluate("window.__s360.visita('CENCO|J521').id"); n0=pg.evaluate("Object.keys(window.__s360.visita('CENCO|J521').q).length")
    pg.click('[data-qv=ok] >> nth=0'); pg.wait_for_timeout(200)
    ok('Visita cerrada no acepta cambios',pg.evaluate("Object.keys(window.__s360.visita('CENCO|J521').q).length")==n0)
    pg.click('[data-paso="6"]'); pg.click('#btnNuevaV'); pg.wait_for_timeout(200); pg.click('[data-qv=ok] >> nth=0'); pg.wait_for_timeout(300)
    nid=pg.evaluate("window.__s360.visita('CENCO|J521').id")
    ok('Nueva visita tiene otro ID',nid!=closed,nid)
    ok('Historial conserva las dos visitas',pg.evaluate("window.__s360.ALLV.length")==2)
    pg.click('[data-v=hist]'); pg.wait_for_timeout(300); ok('Vista Historial lista visitas',pg.locator('[data-hist]').count()>=2)
    # 4) respaldo y restauración
    pg.click('[data-v=datos]'); pg.wait_for_timeout(200)
    with pg.expect_download() as d: pg.click('#btnBak')
    d.value.save_as('/tmp/respaldo.json'); bk=json.load(open('/tmp/respaldo.json'))
    ok('Respaldo incluye visitas y archivos',len(bk['visits'])==2 and bk['kv'].get('base'),f"{len(bk['visits'])} visitas")
    pg.evaluate("window.__s360.DB.putMany({base:undefined,stock:undefined},[],true)")
    for _ in range(2):
        with pg.expect_file_chooser() as fc: pg.click('#btnRest')
        fc.value.set_files('/tmp/respaldo.json'); pg.wait_for_timeout(800)
    ok('Restauración recupera visitas y base',pg.evaluate("window.__s360.ALLV.length")==2 and pg.evaluate("(window.__s360.S.base||[]).length")>80)
    # 5) supervisor reemplazado
    ok('William Miranda se muestra como Leandro Lopez',pg.evaluate("(window.__s360.S.base||[]).some(s=>s.sup==='LEANDRO LOPEZ')&&!(window.__s360.S.base||[]).some(s=>/WILLIAM/i.test(s.sup))"))
    # 6) sin internet
    pg.wait_for_timeout(1500); ctx.set_offline(True); pg.reload(); pg.wait_for_timeout(1500)
    ok('Abre sin internet (service worker)',pg.locator('#main').inner_text().strip()!='' and pg.evaluate("typeof XLSX")=='object')
    ok('Lector alternativo es local',pg.evaluate("fetch('vendor/zxing.min.js').then(r=>r.ok)"))
    ctx.set_offline(False)
    ok('Sin errores de JavaScript',not errs,str(errs[:2]))
    b.close()
print(f"\n{sum(1 for r in R if r[1])}/{len(R)} pruebas OK"); sys.exit(0 if all(r[1] for r in R) else 1)
