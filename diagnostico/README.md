# Vértice · Diagnóstico de Instagram (rediseño)

Página estática (sin build): `index.html` + `assets/f/` (miniaturas WebP 240 px de sesiones reales de Vértice) + `assets/marca/` (logo del kit de marca).

Estilo: kit de marca Vértice (carbón #1C1C1C, crema #F2EFE9, piedra #A9A6A1, lima #B9C77A; Noto Serif Display en mayúsculas para títulos, Montserrat para texto, Pinyon Script para capitulares; secciones que alternan oscuro y crema).

Idea: un celular 3D hecho en CSS (sin librerías) queda fijo en pantalla y viaja entre secciones. Entre una sección y otra gira 360°, muestra el dorso y vuelve con la pantalla de la sección siguiente:

| Sección | Pantalla del celu |
|---|---|
| Hero | Perfil antes / después (toggle) |
| Probalo | Chat con Vértice que repite lo que elegís en el mini diagnóstico |
| Qué vemos | Perfil con 4 pines vinculados a las tarjetas |
| Qué recibís | Informe de ejemplo, se resalta el bloque de cada tarjeta |
| Cómo se reparte | Dona con el reparto orientativo |
| Para quién | Perfil que cambia según el rubro |
| Cierre | Botón para pedir el diagnóstico |

Se puede arrastrar para girarlo. En celular, entre secciones se achica a un mini celu en el borde derecho; tocándolo vuelve a su pantalla. Respeta `prefers-reduced-motion`.

Peso de la primera carga: ~23 KB de HTML comprimido + ~100 KB de imágenes + fuentes de Google.
Contenido y formularios: los de la landing original (`landing-diagnostico.html`).
