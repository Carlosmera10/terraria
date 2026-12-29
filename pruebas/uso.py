#!/usr/bin/env python3
"""Prueba de uso normal de la Guía Terraria.

Uso:  python3 pruebas/uso.py   (necesita: pip install playwright && python -m playwright install chromium)

Lo más importante: todo lo que se marca sigue marcado al cerrar del todo la app y volver a abrirla.
También: cada casilla de la app guarda de verdad, nada se sale del ancho del móvil, el botón Atrás,
la búsqueda en los dos idiomas, las metas, la copia de seguridad y el uso sin conexión.
"""
import json, sys, tempfile
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from servidor import CAMBIOS, ENTORNO, URL, arranca, argumentos

MAL = []


def ok(n, c, d=''):
    print(('  OK   ' if c else '  MAL  ') + n + ('' if c or not d else f'  ->  {d}'))
    if not c:
        MAL.append(n)


# Todas las pantallas: secciones con sus filtros y todas las fichas
PANTALLAS = r'''()=>{const L=[];for(const[k]of SEC)L.push(['sec',k]);
 for(const v of['todos','faltan','eventos'])L.push(['jf',v]);for(const v of['faltan','tengo','todos'])L.push(['nf',v]);
 for(const c of'mrgs')for(let f=0;f<9;f++)L.push(['eq',c+f]);
 for(const[t,k]of VISIBLES)L.push([t,k]);for(const d of DONDE)L.push(['do',d.i]);for(let i=0;i<9;i++)L.push(['fa',String(i)]);
 for(const x of['an','ca','fe','ma'])L.push([x,'x']);return L}'''
PON = r'''([t,k])=>{pila=[];F.jf='todos';F.nf='todos';F.ef=-1;F.ec='';F.cat='';F.fa='';F.q='';
 if(t==='sec')sec=k;else if(t==='jf'){sec='jefes';F.jf=k}else if(t==='nf'){sec='npc';F.nf=k}else if(t==='eq'){sec='equipo';F.ec=k[0];F.ef=+k[1]}else{sec='ahora';pila=[[t,k]]}
 pinta();if(sec==='objetos')pintaRes();pintaFicha(true)}'''


def main():
    from playwright.sync_api import sync_playwright
    srv, puerto = arranca()
    er = []
    with sync_playwright() as pw:
        def abre(perfil, ancho=390, alto=844, **k):
            c = pw.chromium.launch_persistent_context(str(perfil), args=argumentos(puerto), env=ENTORNO, viewport={'width': ancho, 'height': alto}, is_mobile=True, has_touch=True, accept_downloads=True, **k)
            g = c.pages[0] if c.pages else c.new_page()
            g.on('pageerror', lambda e: er.append(str(e)[:200]))
            g.on('console', lambda m: er.append('consola: ' + m.text[:200]) if m.type == 'error' and 'ERR_' not in m.text else None)
            g.goto(URL); g.wait_for_timeout(400)
            return c, g

        tmp = Path(tempfile.mkdtemp())
        print('1. Lo marcado se queda guardado')
        c, g = abre(tmp / 'a')
        ok('Abre en Ahora, en la primera fase', g.evaluate('sec') == 'ahora' and 'Primeros días' in g.inner_text('#cab') and g.locator('.paso').count() > 0)
        # como lo haría una persona: tocando
        g.click('text=Acabo de empezar')
        primero = g.locator('#vista .pasos .paso').first
        texto1 = primero.locator('b').first.inner_text()
        primero.locator('.chk').click(); g.wait_for_timeout(100)
        ok('Al marcar un paso desaparece de «Lo siguiente»', texto1 not in g.locator('#vista .card', has_text='Lo siguiente').first.inner_text())
        g.click('#nav >> text=Jefes'); g.locator('.fila', has_text='Eye of Cthulhu').locator('.chk').click()
        g.click('#nav >> text=Mi partida'); g.select_option('#pvida', '200'); g.select_option('#ppico', 'Gold Pickaxe')
        g.click('#vista >> text=Carmesí >> nth=0'); g.locator('button.chip', has_text="Night's Edge").click()
        g.locator('.falta .chk', has_text='Stinger').click()
        g.click('#nav >> text=Más'); g.click('#fc >> text=NPC'); g.locator('.fila', has_text='Mercader ya vive aquí').locator('.chk').click()
        antes = g.evaluate('JSON.stringify(S)')
        c.close()  # se cierra el navegador entero
        c, g = abre(tmp / 'a')
        ok('Tras cerrar y abrir, todo sigue igual', g.evaluate('JSON.stringify(S)') == antes, g.evaluate('JSON.stringify(S)'))
        s = g.evaluate('S')
        ok('Siguen el paso, el jefe, el NPC, la vida, el pico, el bioma y la meta', bool(s['h'].get('casa') and s['j'].get('Eye of Cthulhu') and s['n'].get('Merchant') and s['vida'] == 200 and s['pico'] == 'Gold Pickaxe' and s['m'] == 'carm' and s['metas'] == ["i:Night's Edge"] and s['g']["i:Night's Edge"]))
        g.evaluate("va('ahora')")
        ok('El paso marcado no vuelve como pendiente', texto1 not in g.locator('#vista .card', has_text='Lo siguiente').first.inner_text())
        g.click('.testigo button >> nth=0')
        ok('Y aparece como hecho en su fase', g.locator('#fc .paso.ok', has_text=texto1).locator('input').is_checked())
        c.close()

        print('2. Cada casilla de cada pantalla guarda su dato')
        c, g = abre(tmp / 'b')
        r = g.evaluate('''async([P,pon])=>{const pant=eval(P)(),poner=eval(pon),vistas=new Set(),mal=[];let n=0;
          for(const base of [{},{hm:1}]){S=NUEVA();if(base.hm)for(const j of REQ)if(j!=='Brain of Cthulhu')S.j[j]=1;S.metas=["i:Zenith","i:Ankh Shield","i:Terraspark Boots","n:Wizard","j:Skeletron"];S.c=base.hm?'m':'';S.m=base.hm?'corr':'';const ini=JSON.stringify(S);
          for(const p of pant){poner(p);for(const e of document.querySelectorAll('input[type=checkbox]')){
            if(!e.dataset.m||!e.dataset.k){mal.push('casilla suelta en '+p);continue}
            const id=(base.hm||0)+e.dataset.m+'|'+e.dataset.k;if(vistas.has(id))continue;vistas.add(id);n++;
            const era=e.checked;e.checked=!era;alMarcar(e);
            const canon=x=>JSON.stringify(x,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort().filter(([a,b])=>!(b&&typeof b==='object'&&!Array.isArray(b)&&!Object.keys(b).length))):v);
            const q=lee();if(canon(q)!==canon(S))mal.push('no se guarda igual: '+id);
            if(JSON.stringify(S)===ini.replace('"ini":0','"ini":1'))mal.push('no cambia nada: '+id);
            S=q;poner(p);const f=[...document.querySelectorAll('input[type=checkbox]')].find(x=>x.dataset.m===e.dataset.m&&x.dataset.k===e.dataset.k);
            if(f&&f.checked===era)mal.push('vuelve como estaba: '+id);
            S=JSON.parse(ini);guarda();poner(p)}}}
          return{n,mal}}''', [PANTALLAS, PON])
        ok(f"{r['n']} casillas distintas probadas, todas guardan", r['n'] > 800 and not r['mal'], r['mal'][:6])
        c.close()

        print('3. Marcar todo, cerrar y abrir')
        c, g = abre(tmp / 'c')
        g.evaluate('''()=>{for(const p of PASOS)marcaPaso(p,true);S.m='corr';S.c='s';for(const j in JEFES)marca('j',j,1);for(const e in EVENTOS)marca('j',e,1);for(const n in NPC)marca('n',n,1);for(const o in OBJ)marca('t',o,1);for(const[j,o]of Object.entries(JEFES))for(const t of o.p)marca('h',prepId(j,t),1);S.metas=[...Object.keys(OBJ).map(x=>'i:'+x),...Object.keys(JEFES).map(x=>'j:'+x),...Object.keys(NPC).map(x=>'n:'+x)];guarda()}''')
        antes = g.evaluate('localStorage.getItem(K)')
        c.close(); c, g = abre(tmp / 'c')
        ok('Con todo marcado, sigue todo al volver', g.evaluate('localStorage.getItem(K)') == antes and g.evaluate('JSON.stringify(S)') == antes and len(antes) > 20000, len(antes))
        ok('Los pasos de todas las fases salen hechos', g.evaluate("PASOS.filter(p=>!pasoHecho(p)).map(p=>p.i)") == [], g.evaluate("PASOS.filter(p=>!pasoHecho(p)).map(p=>p.i)"))
        ok('Un aviso claro si el navegador no deja guardar', g.evaluate('''()=>{const f=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('lleno')};guarda();const v=!$('#noguarda').hidden;Storage.prototype.setItem=f;guarda();return v&&$('#noguarda').hidden}'''))
        c.close()

        print('4. Nada se sale del ancho del móvil')
        for an, al in ((320, 640), (360, 780), (412, 915), (740, 360), (844, 390)):
            c, g = abre(tmp / f'w{an}', an, al, reduced_motion='reduce')
            r = g.evaluate('''([P,pon])=>{const pant=eval(P)(),poner=eval(pon),mal=[];S.metas=["i:Zenith","i:Ankh Shield","j:Moon Lord"];S.ini=0;
              for(const p of pant){poner(p);const W=document.documentElement;if(W.scrollWidth>innerWidth)mal.push(p.join(' ')+' página '+W.scrollWidth);
                const f=$('#fc');if(!$('#ficha').hidden&&f.scrollWidth>f.clientWidth)mal.push(p.join(' ')+' ficha '+f.scrollWidth);
                if(p[0]==='sec'||p[0]==='je'||p[0]==='fa')for(const e of document.querySelectorAll('#cab *,#vista *,#nav *,#fc *')){const b=e.getBoundingClientRect();if(b.width&&!e.closest('svg,.oculto')&&!/oculto/.test(e.className)&&b.right>innerWidth+1&&getComputedStyle(e).position!=='absolute')mal.push(p.join(' ')+' '+e.tagName+'.'+e.className+' '+Math.round(b.right))}}
              return[pant.length,mal.slice(0,8),mal.length]}''', [PANTALLAS, PON])
            ok(f'{an}×{al}: {r[0]} pantallas dentro del ancho', r[2] == 0, r[1])
            pq = g.evaluate('''()=>{sec='ahora';pila=[];pinta();pintaFicha();return[...document.querySelectorAll('#app button,#app select,#app .chk')].filter(e=>e.offsetParent&&!e.classList.contains('lk')).map(e=>[e.className||e.tagName,e.getBoundingClientRect().height]).filter(x=>x[1]<42)}''')
            ok(f'{an}×{al}: botones grandes', not pq, pq[:5])
            c.close()

        print('5. Navegación y botón Atrás')
        c, g = abre(tmp / 'n')
        ok('Barra de secciones abajo en el móvil', g.evaluate("(()=>{const b=$('#nav').getBoundingClientRect();return Math.abs(b.bottom-innerHeight)<2&&b.top>innerHeight/2})()"))
        g.click('text=Acabo de empezar')
        g.click('#nav >> text=Jefes'); g.click('.abre >> text=Ojo de Cthulhu'); g.wait_for_timeout(300)
        ok('La ficha sube desde abajo', g.locator('#ficha').is_visible() and g.evaluate("Math.abs($('#ficha').getBoundingClientRect().bottom-innerHeight)<2"))
        g.locator('#fc .lk', has_text='Ojo de aspecto sospechoso').click(); g.locator('#fc .lk', has_text='Lentes').first.click(); g.wait_for_timeout(200)
        ok('De un ingrediente se pasa a su ficha', 'Lentes' in g.inner_text('#ft'))
        g.go_back(); g.wait_for_timeout(200)
        ok('Atrás vuelve a la ficha anterior', 'Ojo de aspecto sospechoso' in g.inner_text('#ft'))
        g.go_back(); g.go_back(); g.wait_for_timeout(200)
        ok('Atrás cierra la ficha y sigues en Jefes', not g.locator('#ficha').is_visible() and g.evaluate('sec') == 'jefes')
        g.click('#nav >> text=Objetos'); g.go_back(); g.wait_for_timeout(200)
        ok('Atrás desde una sección vuelve a Ahora', g.evaluate('sec') == 'ahora')
        g.evaluate("abre('je','Plantera')"); g.locator('#fc .lk').first.click(); g.wait_for_timeout(150); g.click('#ficha >> text=Cerrar'); g.wait_for_timeout(250)
        ok('Cerrar cierra todas las fichas', not g.locator('#ficha').is_visible() and g.evaluate('pila.length') == 0)
        g.evaluate("va('npc')"); g.evaluate("abre('np','Dryad')"); g.reload(); g.wait_for_timeout(300)
        ok('Al recargar sigues en el mismo sitio', g.evaluate('sec') == 'npc' and 'Dríada' in g.inner_text('#ft'))
        g.goto('about:blank'); g.goto(URL + '?abrir=objetos'); g.wait_for_timeout(300)
        ok('Los atajos del icono abren su sección', g.evaluate('sec') == 'objetos')

        print('6. Búsqueda y datos')
        for q, en in (('filo de la noche', "Night's Edge"), ("night's edge", "Night's Edge"), ('nights edge', None), ('dríada', 'Dryad'), ('DRIADA', 'Dryad'), ('moon lord', 'Moon Lord'), ('jungla subsuelo', 'Underground Jungle'), ('Hellstone Bar', 'Hellstone Bar')):
            g.fill('#oq', q); g.wait_for_timeout(60)
            t = g.inner_text('#res')
            if en:
                ok(f'Buscar «{q}» encuentra {en}', en in g.locator('#res .fila').first.inner_text(), t[:80])
        r = g.evaluate('''()=>{const mal=[];for(const[k,o]of Object.entries(OBJ)){if(!ES[k])mal.push(k+' sin español');if(!o[3]&&!REC[k])mal.push(k+' sin origen')}
          for(const[k,L]of Object.entries(REC))for(const[n,e,a]of L){if(!ES[e])mal.push(e);for(const[x,q]of a)if(!ES[x]||!(q>0)||(!OBJ[x]&&!x.startsWith('Any ')))mal.push(k+' > '+x)}
          const T=JSON.stringify([OBJ,JEFES,EVENTOS,NPC,BIOMAS,PASOS,CASA,DONDE,FASES,VETAS]);for(const m of T.matchAll(/\\{([A-Z][^{}":~]*)(?:~[^{}"]*)?\\}/g))if(!ES[m[1]])mal.push('nombre '+m[1]);
          for(const E of EQUIPO)for(const c of'mrgs')for(const x of E[c].flat())if(!OBJ[x])mal.push('equipo '+x);return mal}''')
        ok('Datos completos: todo tiene nombre, origen e ingredientes con ficha', not r, r[:8])
        r = g.evaluate('''()=>{const p=P=>{S=NUEVA();for(const j of P)S.j[j]=1;return[fase(),siguienteJefe()]};const v=[p([]),p(['Eye of Cthulhu']),p(['Eye of Cthulhu','Brain of Cthulhu']),p(['Eye of Cthulhu','Eater of Worlds','Skeletron']),p(REQ.slice(0,5)),p(REQ.slice(0,8)),p(REQ.slice(0,9)),p(REQ)];S=lee();return v}''')
        ok('El siguiente jefe es el correcto en cada momento', [x[1] if len(x) > 1 else None for x in r] == ['Eye of Cthulhu', 'Eater of Worlds', 'Skeletron', 'Wall of Flesh', 'The Destroyer', 'Plantera', 'Golem', None] and [x[0] for x in r] == [0, 1, 1, 2, 3, 4, 5, 8], r)

        print('7. Copia de seguridad')
        g.evaluate("S=NUEVA();S.j={'King Slime':1};S.t={'Starfury':1};S.metas=['i:Zenith'];guarda();va('ajustes')")
        with g.expect_download() as d:
            g.click('text=Guardar copia')
        f = tmp / 'copia.json'; d.value.save_as(f)
        g.evaluate("S=NUEVA();guarda()"); g.set_input_files('#copia', str(f)); g.wait_for_selector('#pregunta .b'); g.click('#pregunta >> text=Recuperar copia'); g.wait_for_timeout(200)
        ok('Guardar y recuperar la copia', g.evaluate("!!S.j['King Slime']&&!!S.t.Starfury&&S.metas[0]==='i:Zenith'&&JSON.stringify(lee())===JSON.stringify(S)"))
        f.write_text('{"app":"otra"}'); g.set_input_files('#copia', str(f)); g.wait_for_timeout(200)
        ok('Un archivo que no es una copia no cambia nada', 'no es una copia' in g.inner_text('#av') and g.evaluate("!!S.t.Starfury"))
        g.click('text=Empezar de cero >> nth=-1'); g.click('#pregunta >> text=Empezar de cero >> nth=-1'); g.wait_for_timeout(100); g.click('#av >> text=Deshacer')
        ok('«Deshacer» recupera lo borrado', g.evaluate("!!lee().t.Starfury"))
        c.close()

        print('8. Instalable y sin conexión')
        c, g = abre(tmp / 'sw')
        g.evaluate('navigator.serviceWorker.ready.then(()=>1)'); g.wait_for_timeout(800)
        g.evaluate("cambia(()=>marca('j','King Slime',1),'')")
        # versión nueva publicada: se descarga, avisa y no toca el progreso ni las cachés de otras apps
        g.evaluate("caches.open('valley-v1').then(()=>1)")
        CAMBIOS['sw.js'] = lambda b: b.replace(b'CACHE = "terraria-v', b'CACHE = "terraria-v9')
        g.reload(); g.wait_for_selector('#av >> text=Actualizar', timeout=9000); g.click('#av >> text=Actualizar'); g.wait_for_timeout(700)
        ks = g.evaluate('caches.keys()')
        ok('Se actualiza sola y conserva el progreso', len([k for k in ks if k.startswith('terraria-v9')]) == 1 and len(ks) == 2 and 'valley-v1' in ks and g.evaluate("!!S.j['King Slime']"), ks)
        c.set_offline(True); srv.shutdown(); srv.server_close(); g.reload(); g.wait_for_timeout(700)
        ok('Funciona sin conexión y con el progreso', g.locator('#vista .card').count() > 2 and g.evaluate("!!S.j['King Slime']") and g.evaluate("document.fonts.check('800 20px \"Big Shoulders\"')"))
        g.evaluate("va('objetos')"); g.fill('#oq', 'zenith'); g.wait_for_timeout(80); g.locator('#res .abre').first.click()
        ok('Sin conexión se busca y se abren fichas', 'Cénit' in g.inner_text('#ft'))
        cd = c.new_cdp_session(g)
        m = cd.send('Page.getAppManifest'); fallos = [e['errorId'] for e in cd.send('Page.getInstallabilityErrors')['installabilityErrors']]
        ok('Chrome la considera instalable', m.get('url', '').endswith('app.webmanifest') and not m.get('errors') and not set(fallos) - {'in-incognito'}, fallos)
        c.close()
        ok('Sin errores en ningún momento', not er, er[:5])


if __name__ == '__main__':
    main()
    print('\nResultado:', 'TODO BIEN' if not MAL else f'{len(MAL)} FALLOS: ' + '; '.join(MAL))
    sys.exit(1 if MAL else 0)
