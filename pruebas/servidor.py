"""Sirve esta carpeta como si fuera https://carlosmera10.github.io/terraria/, con un certificado de usar y tirar.
Así las pruebas usan la dirección real, el almacenamiento real y el funcionamiento sin conexión, sin salir a internet."""
import http.server, os, ssl, subprocess, tempfile, threading
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
HOST = 'carlosmera10.github.io'
URL = f'https://{HOST}/terraria/'
TIPOS = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png',
         '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json'}
pedidas = []
CAMBIOS = {}  # archivo -> función que lo modifica al servirlo (para simular una versión nueva)


class Maneja(http.server.BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def do_GET(self):
        ruta = self.path.split('?')[0].split('#')[0]
        pedidas.append((self.headers.get('Host', ''), self.path))
        f = RAIZ / (ruta[len('/terraria/'):] or 'index.html') if ruta.startswith('/terraria/') else None
        sirve = bool(f and f.is_file() and RAIZ in f.resolve().parents and 'pruebas' not in f.parts and '.git' not in f.parts)
        c = f.read_bytes() if sirve else (MARCO if self.headers.get('Host', '').startswith('evil.example') else b'no')
        if sirve and f.name in CAMBIOS: c = CAMBIOS[f.name](c)
        self.send_response(200 if sirve or c is MARCO else 404)
        self.send_header('Content-Type', TIPOS.get(f.suffix, 'application/octet-stream') if sirve else 'text/html')
        self.send_header('Content-Length', str(len(c))); self.end_headers(); self.wfile.write(c)

    def log_message(self, *a): pass


MARCO = f'<iframe src="{URL}" width=400 height=600></iframe>'.encode()


def arranca():
    d = Path(tempfile.mkdtemp())
    subprocess.run(['openssl', 'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', str(d / 'k'), '-out', str(d / 'c'), '-days', '2', '-subj', f'/CN={HOST}'], check=True, capture_output=True)
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Maneja); s.daemon_threads = True; s.handle_error = lambda *a: None
    x = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); x.load_cert_chain(d / 'c', d / 'k')
    s.socket = x.wrap_socket(s.socket, server_side=True)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s, s.server_address[1]


def argumentos(puerto):
    """Cualquier dirección va a este servidor: nada sale a internet."""
    return [f'--host-resolver-rules=MAP * 127.0.0.1:{puerto}', '--ignore-certificate-errors', '--no-proxy-server']


# El navegador de pruebas solo habla con este servidor: sin proxy del sistema
ENTORNO = {k: v for k, v in os.environ.items() if 'proxy' not in k.lower()}
