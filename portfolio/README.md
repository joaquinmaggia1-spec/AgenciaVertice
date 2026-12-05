# Portfolio comercial · Vértice Studio

Portfolio de Joaquín Maggia / Vértice inspirado en el ritmo de scroll de una web editorial de referencia, hecho con código, marca y contenido propios.

- **Stack:** GSAP 3 (ScrollTrigger + SplitText) y Lenis, a través de `kit/motion.js` (copia del kit del PR #4, para que la carpeta funcione sola).
- **Reel del hero:** renderizado con HyperFrames (HTML → MP4) usando tomas de CENIT. `assets/v/reel.mp4` lleva títulos (se ve en el visor "Ver reel"); `assets/v/reel-bg.mp4` es la versión limpia de fondo.
- **Marca:** kit oficial (carbón, crema, piedra, lima; Noto Serif Display + Montserrat + Pinyon Script), fuentes servidas desde `assets/fonts/`.

## Secciones
1. Puerta de entrada: logo + polaroid + "Ingresar"; al entrar la pantalla se rompe en pedazos.
2. Hero: "VÉRTICE" sobre el reel; con el scroll el reel se vuelve un cuadro y entran "JOAQUÍN · MAGGIA" + índice.
3. Trabajos: número gigante fijo que gira como odómetro mientras pasan los 6 proyectos.
4. Mancha de tinta que cubre la pantalla + sílabas gigantes "ES·TRA·TE·GIA" con un círculo lima dibujado.
5. Servicios en carbón con texto apilado línea por línea y polaroids flotando.
6. Borde rasgado → frase apilada → foto a sangre que se abre → "DESDE CÓRDOBA".
7. Contacto (WhatsApp / mail) y pie sobre video aéreo.

## Material provisorio
Las piezas son trabajos ya hechos en el proyecto (CENIT, Diagnóstico de Instagram, landing de Vértice, tomas de eventos, loteos e industria). Para cambiar fotos o videos, reemplazá los archivos en `assets/f/` y `assets/v/` con el mismo nombre, o editá cada `<article class="work">` en `index.html`.
