# ⛏️ Guía Terraria (no oficial)

Guía de juego en español para Terraria (versión 1.4.6 de Android, dificultad Clásico), pensada para tenerla en el móvil mientras juegas. Marcas lo que llevas hecho y te dice **qué hacer a continuación, cómo prepararte para cada jefe, cómo se fabrica cada objeto y dónde se consigue**. Herramienta de aficionado, sin relación con Re-Logic ni 505 Games.

## Abrir e instalar
**https://carlosmera10.github.io/terraria/**
- **Android (Chrome):** menú ⋮ → *Añadir a pantalla de inicio* → *Instalar*.
- **Ordenador (Chrome o Edge):** icono de instalar, a la derecha de la barra de direcciones.

## Qué hace
- **Ahora:** los siguientes pasos de tu fase (hay 9), el siguiente jefe, el equipo que te conviene, tu próximo pico y los NPC que ya pueden llegar.
- **Jefes y eventos:** cómo se invocan, dónde, preparativos, estrategia y botín, con casilla de derrotado.
- **Objetos:** 655 fichas con búsqueda en español e inglés. En las recetas se pasa de un ingrediente a su ficha.
- **Mi partida:** clase, bioma maligno, vida, pico y metas. Cada meta enseña los ingredientes que te faltan.
- **Equipo:** armas, armadura, accesorios y pociones por fase y clase.
- **NPC:** qué hace falta para que lleguen, qué ofrecen y dónde son más felices.
- **Biomas y minerales:** qué hay en cada sitio y qué pico necesitas.
- **Dónde mirar:** en qué menú del juego está cada dato, con los nombres en inglés.
- **Nombres en los dos idiomas:** español y, al lado, el nombre exacto del juego en inglés.
- **Todo lo que marcas queda guardado.** No hay casillas «por hoy». La app escribe cada cambio, lo vuelve a leer y avisa si el dispositivo no ha podido guardarlo.
- Funciona sin conexión. El botón Atrás de Android cierra la ficha, vuelve a Ahora y después sale.
- **Copia de seguridad** en un archivo, en Ajustes. Tu progreso está solo en tu dispositivo (localStorage, clave `terraria_v1`).

## Datos
- Fuente: la [wiki oficial de Terraria](https://terraria.wiki.gg) (sus textos tienen licencia CC BY-NC-SA 4.0), consultada en diciembre de 2026. De ella salen los datos: recetas, cifras, condiciones y nombres. Las explicaciones están escritas con palabras propias.
- No se usa ningún paquete de datos de terceros ni ninguna imagen del juego. Los dibujos y los iconos son propios (`arte.js`, `iconos/`).
- Los nombres en español son los del juego según la wiki. Los que no lo tienen, o no se ha encontrado, son traducción propia: están en la lista `PROPIOS` de `datos.js` y su ficha lo avisa.
- Terraria es una marca de Re-Logic.

## Seguridad
- **Política de seguridad (CSP)** en `index.html`: solo se ejecutan archivos de la carpeta `/terraria/` (ni siquiera los de otras apps del mismo dominio) y no se permite ninguna conexión a internet. Si cambias la dirección de la app, cambia también esa línea.
- **Nada se pinta como HTML.** Todo pasa por la función `h()` de `texto.js`, que solo escribe texto.
- **Lo que entra se limpia.** El progreso guardado y las copias pasan por `sanea()`, en `estado.js`: solo quedan nombres y valores conocidos.
- **Almacenamiento:** solo usa claves que empiezan por `terraria_` y nunca lee las de otras apps.
- **Marcos:** `marco.js` oculta la app si otra web la mete dentro de un marco.
- **Sin contraseñas ni tokens.** La app no los pide ni los usa.
- **Pruebas automáticas.** GitHub las pasa en cada cambio (pestaña *Actions* → *Prueba de seguridad*). Para pasarlas en el ordenador:
  ```
  pip install playwright && python -m playwright install chromium
  python3 pruebas/seguridad.py
  python3 pruebas/uso.py
  ```

**Al cambiar cualquier archivo de la app**, ejecuta `python3 pruebas/huellas.py`. Recalcula las huellas SHA-256 de `index.html` y sube la versión de `sw.js`. Si no lo haces, el navegador bloquea el archivo cambiado y la prueba sale en rojo.

## Archivos
- `index.html`, `estilos.css`: página y diseño.
- `app.js`: secciones, fichas, búsqueda y navegación. `inicio.js`: Ajustes, copias, instalación y arranque.
- `estado.js`: tu progreso (guardar, leer, limpiar, fases y metas). `texto.js`: pintar texto y nombres en dos idiomas.
- `datos.js`: nombres, objetos y recetas. `mundo.js`: NPC, biomas y minerales. `jefes.js`: jefes, eventos, pasos y equipo. `donde.js`: «Dónde mirar».
- `arte.js`: los paisajes de la cabecera y los iconos de las secciones. `iconos/`: iconos de la app.
- `marco.js`: protección contra marcos. `sw.js`: uso sin conexión. `app.webmanifest`: instalación.
- `fuentes/`: Big Shoulders Display y Atkinson Hyperlegible Next (licencia SIL OFL, en `LICENCIAS.txt`).
- `pruebas/`: `seguridad.py` (ataques), `uso.py` (uso normal), `servidor.py` (sirve la app para las pruebas) y `huellas.py`.
