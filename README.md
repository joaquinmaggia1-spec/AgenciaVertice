# Vértice Studio Creativo · Landing

Landing de la agencia Vértice (branding, pauta, gestión de redes y fotografía). Sitio estático: `index.html` + `assets/`, sin build.

## Publicar en Vercel
Importar el repo en vercel.com/new. Framework: Other. Sin comando de build. Directorio de salida: la raíz.

## Créditos de medios
- Videos: Mixkit (licencia gratuita de Mixkit).
- Fotos: Unsplash (licencia Unsplash).

## Animación: GSAP + Lenis (stack por defecto)

Toda landing nueva usa **GSAP 3** (con ScrollTrigger y SplitText, gratis desde la 3.13) y **Lenis** para el scroll suave. Están instalados con npm y copiados a `vendor/` para que el sitio siga siendo estático: Vercel no necesita build.

| Carpeta | Qué hay |
|---|---|
| `vendor/gsap/` | `gsap.min.js`, `ScrollTrigger.min.js`, `ScrollToPlugin.min.js`, `SplitText.min.js` |
| `vendor/lenis/` | `lenis.min.js`, `lenis.css` |
| `kit/motion.js` | Arranca Lenis sincronizado con ScrollTrigger y suma ayudas por atributo |
| `plantilla/` | Página de ejemplo con todo funcionando (abrir `/plantilla`) |

### Usarlo en una landing
```html
<head>
  <link rel="stylesheet" href="/vendor/lenis/lenis.css">
</head>
<body>
  ...
  <script src="/vendor/gsap/gsap.min.js"></script>
  <script src="/vendor/gsap/ScrollTrigger.min.js"></script>
  <script src="/vendor/gsap/SplitText.min.js"></script> <!-- opcional -->
  <script src="/vendor/lenis/lenis.min.js"></script>
  <script src="/kit/motion.js"></script>
  <script>
    const { gsap, ScrollTrigger, lenis } = window.Vertice;
    // animaciones propias de la landing
  </script>
</body>
```

Ayudas sin escribir JS:
- `data-reveal` aparece al entrar en pantalla (`left`, `right`, `scale`; retardo con `data-reveal-delay="0.2"`).
- `data-parallax="0.3"` mueve el elemento más lento que el scroll.
- `data-split` hace entrar un título palabra por palabra (`data-split="chars"`, letra por letra).

`window.Vertice.lenis.scrollTo('#seccion')` desplaza suave por código, y los enlaces `#ancla` ya lo hacen solos. Con *reducir movimiento* activado en el sistema, Lenis no arranca y las ayudas muestran todo sin animar. Para cambiar opciones, definir `window.VERTICE_MOTION = { lenis: { lerp: 0.08 }, parallax: false }` antes de cargar `kit/motion.js`.

Sin npm también funciona por CDN: `https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js` y `https://unpkg.com/lenis@1.3.30/dist/lenis.min.js`.

### Actualizar versiones
```bash
npm install            # o npm update gsap lenis
npm run vendor         # copia los builds a vendor/ (versiones en vendor/VERSIONS.json)
```
