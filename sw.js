// Funcionamiento sin conexión de la Guía Terraria.
// - Cada versión de la app se descarga entera y se guarda junta: nunca se mezclan archivos de dos versiones.
// - La app se abre siempre desde lo guardado, con o sin conexión. Si hay versión nueva, se descarga detrás y avisa.
// - Aquí solo se guardan los archivos de la app. Tu progreso está aparte y no se toca.
// - pruebas/huellas.py cambia estas dos líneas solo cuando cambia algún archivo de la lista.
const CACHE = "terraria-v2";
const HUELLA = "a516c2b9ad0c588e";
const FILES = ["index.html", "marco.js", "estilos.css", "datos.js", "mundo.js", "jefes.js", "donde.js", "texto.js", "arte.js", "estado.js", "app.js", "inicio.js",
  "app.webmanifest", "iconos/icono-192.png", "iconos/icono-512.png", "iconos/icono-maskable.png", "iconos/apple-touch-icon.png", "fuentes/big-shoulders-800.woff2", "fuentes/atkinson-next.woff2"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  // Solo se borran las cachés de esta app: las demás de carlosmera10.github.io comparten origen.
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("terraria-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const g = await c.match(req.mode === "navigate" ? "index.html" : req, { ignoreSearch: true });
    return g || fetch(req);
  })());
});
