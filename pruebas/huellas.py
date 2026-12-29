#!/usr/bin/env python3
"""Recalcula las huellas SHA-256 (atributo integrity) de los scripts y estilos de index.html.
Ejecútalo después de cada cambio de código:  python3 pruebas/huellas.py
También sube la versión de sw.js si ha cambiado algo, para que el móvil descargue la versión nueva.
Si una huella no coincide con su archivo, el navegador no lo carga y la app se queda en blanco."""
import base64, hashlib, re, sys
from pathlib import Path
RAIZ = Path(__file__).resolve().parent.parent
def huella(f): return 'sha256-' + base64.b64encode(hashlib.sha256((RAIZ / f).read_bytes()).digest()).decode()
def actualiza(html):
    def pon(m):
        etiqueta, f = m[0], m[2]
        etiqueta = re.sub(r'\s+integrity="[^"]*"', '', etiqueta)
        return etiqueta[:-1].rstrip('/') + f' integrity="{huella(f)}">'
    return re.sub(r'<(script|link rel="stylesheet")[^>]*?(?:src|href)="([^":]+\.(?:js|css))"[^>]*>', pon, html)
def version(sw, html):
    """Si ha cambiado algún archivo de la app, sube el número de CACHE para que el móvil se actualice."""
    h = hashlib.sha256()
    for f in re.findall(r'"([^"]+\.(?:js|css|woff2|png|html|webmanifest))"', re.search(r'FILES = \[(.*?)\]', sw, re.S)[1]):
        h.update(f.encode()); h.update(html.encode() if f == 'index.html' else (RAIZ / f).read_bytes())
    nueva = h.hexdigest()[:16]
    if f'HUELLA = "{nueva}"' in sw:
        return sw
    primera = 'HUELLA = ""' in sw
    sw = re.sub(r'HUELLA = "[^"]*"', f'HUELLA = "{nueva}"', sw, count=1)
    return sw if primera else re.sub(r'CACHE = "terraria-v(\d+)"', lambda m: f'CACHE = "terraria-v{int(m[1]) + 1}"', sw, count=1)
if __name__ == '__main__':
    p, q = RAIZ / 'index.html', RAIZ / 'sw.js'
    html, sw = p.read_text(), q.read_text(); html2 = actualiza(html); sw2 = version(sw, html2)
    igual = html == html2 and sw == sw2
    if '--comprobar' in sys.argv:
        sys.exit(0 if igual else 1)
    p.write_text(html2); q.write_text(sw2)
    print('Huellas al día' + (' (sin cambios)' if igual else ' (actualizadas)') + ', ' + re.search(r'terraria-v\d+', sw2)[0])
