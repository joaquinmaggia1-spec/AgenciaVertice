# Landing FPV / B-roll aéreo (cliente drones)

Landing de una página con un **DJI Avata 2 en 3D** (three.js, generado por código) que acompaña todo el scroll:
despega en el hero, baja y sube según la sección, esquiva el cursor, saca una foto al tocarlo y aterriza en la "H" del CTA final.
Arriba, una capa tipo antiparras FPV (REC, altímetro, velocidad, batería, modo de vuelo).

Hero con el video real del Avata 2 despegando (`assets/v`); al scrollear entra el gemelo 3D.

Estructura: Hero · Social proof (trabajos) · Problem · Benefits (dial) · How it works (pasos + piloto) · FAQ · Final CTA.

- Fotos: material propio del cliente, en `assets/f/` (WebP, `-s` = versión chica).
- Marcadores `{{...}}` = datos a completar (nombre, equipo, plazos, zona, testimonio, número de WhatsApp).
- Marca: CENIT · Servicios de dron, según su manual de identidad v1.0 (logo dibujado en SVG, Azul #1E4BFF, Grafito #0B0D12, Niebla #E6E6E3, Señal #D7FF3A; Archivo condensada/expandida, Instrument Serif, IBM Plex Mono).
