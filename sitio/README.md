# Vértice · Sitio para dueños de negocios

Sitio estático (sin build): `index.html`, `privacidad.html`, `favicon.svg`, `assets/`.
Dirección: sitio por capítulos (ref. tablero Pinterest "landiggg") con una cámara réflex 3D fija que acompaña todo: dispara 6 fotos en Qué hacemos, colores por capítulo, slider con eco en Para quién. Three.js r160 vendorizado. Instrument Serif + Manrope.

## Pendiente
- Logo original en SVG/PNG grande (hoy es un wordmark en Cinzel, `data-logo`).
- `assets/og.jpg` para compartir en redes.
- El formulario arma un mensaje de WhatsApp/email; no guarda los datos en ningún servidor.

## Créditos
Fotos: las de `assets/trabajos/` son sesiones reales de Vértice (gimnasio, evento de agencia de viajes, catering, glamping, música en vivo, barista, campo, montaña), tomas propias con dron (`dron-*`: ruta, parque solar, planta industrial, glamping) y la foto del equipo (`equipo*`, usada en Quiénes somos). Optimizadas a 1400px y recortes 720x900 (`-45.jpg`). El resto de `assets/` es de Unsplash.


Rendimiento (2026-12-01): se quitó "Cómo lo hacemos" a pedido. Imágenes en WebP (`-s` 480x600 para disparos, `-45` 720x900, `-t` miniaturas, completas a 1200px), fotos de disparos con `data-src` que cargan cuando se acerca "Qué hacemos", import map + modulepreload en el head para bajar three.js en paralelo, y render a ~30 fps cuando la cámara está quieta. Primera carga: 1180 KB → 310 KB en escritorio, 657 KB → 298 KB en celular.
