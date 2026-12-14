# Sistema de diseño · La Rosinelda

Fuente única para quien toque la interfaz. Si una decisión no está aquí, se agrega aquí antes de implementarla.
Reglas de detalle (botones, etiquetas, espaciado, copy): [`docs/ui-rules.md`](ui-rules.md). La marca manda sobre cualquier regla genérica.

## Marca
- Logo: `public/brand/rosinelda-logo.svg`, siempre como imagen. El nombre gigante de la portada es tipografía y no reemplaza al logo.
- Tipos: **Myriad Pro Bold** (`font-display`), para títulos, navegación, botones y precios grandes. **Open Sans** (`font-sans`), para el texto.
- **Paleta oficial (solo estos 7 HEX, sin derivados):** blanco `#FFFFFF` (fondo principal), marrón `#61340E` (texto y bloques oscuros), café `#875C38`, beige `#D9C090`, rojo `#BB1F34` (acciones y precio), amarillo `#FBD356` (etiquetas) y celeste `#7DCBE3`. Tokens en `src/app/globals.css`.
- **Reglas de contraste** (se verifican con `node scripts/_contrast.mjs`):
  - Nunca blanco sobre amarillo, celeste o beige; nunca marrón sobre rojo; nunca amarillo como texto sobre blanco; el rojo y el amarillo no se tocan.
  - Sobre amarillo, celeste y beige el texto va en marrón; sobre rojo, marrón o café, en blanco.
  - Rojo o café sobre beige solo en texto grande (AA-grande).

## Sistema suizo (vigente desde el 13-dic)
- **Grilla:** 12 columnas (`.grid-12`), texto alineado a la izquierda y en bandera (nunca justificado), con un máximo de 65ch.
- **Escala:** tres tamaños de título en Myriad (display, H2 y H3); nada intermedio.
- **Paleta por uso:**
  - **Blanco:** alrededor del 50% de la página; es el fondo de todo el cuerpo del sitio.
  - **Marrón** (`--blk`, alrededor del 25%): bloques oscuros con texto blanco.
  - **Celeste y beige:** se alternan en las bandas.
  - **Rojo** (menos del 5%): solo acción principal y precio.
  - **Amarillo** (menos del 5%): solo etiquetas.
  - El rojo y el amarillo nunca se tocan.
- **Bloques:** un bloque oscuro junto a una foto real a sangre, con esquinas rectas. De aquí sale el peso "de prestigio".
- **Grano:** sutil (opacidad .11), **por elemento**: `.grain` es ruido oscuro para fondos claros y `.grain-dark` es ruido claro para bloques oscuros. Sin modo de mezcla, porque `soft-light` no se ve sobre café. Nunca es una capa fija a pantalla completa ni va sobre fotos o texto pequeño.

## Color por página (acento)
El cuerpo de todas las páginas es blanco. El color de cada página o sabor solo aparece en el encabezado de página (`PageBand`), en las bandas y en la cortina de goteo.

| Ruta | Acento |
|---|---|
| `/` | sin acento (blanco, con bloques marrón) |
| `/sabores` | rojo |
| `/menu` | amarillo |
| `/menu/[slug]` | color del producto (`flavor-theme.ts`) |
| `/arma-tu-helado` | celeste |
| `/historia` | marrón |
| `/visitanos` | beige |

La transición entre páginas (goteo) usa el color de la página destino.

## Tipografía
- Roles en `globals.css`: `text-display`, `text-h2`, `text-h3`, `text-body`, `text-cta` y `text-label`. No se usan tamaños arbitrarios (`text-[Npx]`) en el sitio; si falta un rol, se agrega aquí y en `globals.css`.
- Display: `clamp(2.75rem, 7vw, 7rem)`, interlineado .95 y tracking -0.02em. Lleva `text-balance`.
- H2: `clamp(2rem, 4.5vw, 4rem)`. H3: 1.5–2.25rem.
- Cuerpo: 17–18px con interlineado 1.6 y un máximo de 65ch. Ningún texto baja de 13px.
- Precios: Myriad rojo con `tabular-nums` junto al nombre, siempre con IVA (`priceLabel`). La nota «Precios con IVA» aparece una sola vez, en la cabecera de `/menu`; no se repite por producto.
- `SectionTitle`: regla superior de 2px marrón, etiqueta pequeña a la izquierda y un dato real (`meta`) a la derecha, y debajo el título con máscara por líneas. La etiqueta solo se usa cuando dice algo.
- Campos «Línea» (`.field-line`, login y formularios): etiqueta visible arriba, ayuda debajo, línea inferior de 2px, foco rojo, objetivo de 48px y errores en línea con `aria-describedby`.
- Microcopy cálido de Ibarra, sin datos inventados. Ej. 404: «Esta bola se derritió. Volvamos a la carta.»

## Botones
- **Placa (único estilo):** rectángulo con borde de 2px marrón, Myriad en mayúsculas y placa dura `4px 4px 0` marrón. Alto mínimo de 48px (`src/components/site/button.tsx`, clase `.plate`).
  - Primario: fondo rojo y texto blanco. Secundario: fondo blanco y texto marrón.
  - Hover: se levanta (-2px, -2px, placa de 6px) y la flecha sale por la derecha mientras otra entra desde la izquierda, con máscara.
  - Presionado: se hunde (4px, 4px, sin placa). Carga: `loading` pone `aria-busy` y tres puntos animados. Deshabilitado: opacidad .5. Foco: contorno rojo de 3px.
  - Con reduced motion no hay desplazamientos.
  - Sin botones tipo píldora (`rounded-full`) para acciones.
- Las áreas táctiles miden al menos 44px y el foco usa `focus-visible`.

## Movimiento
- Lenis + ScrollTrigger se encargan del scroll y GSAP de las coreografías; framer-motion solo del estado de los componentes.
- Solo se animan `transform`, `opacity`, `clip-path` y colores de fondo.
- Curvas: entradas con `cubic-bezier(.22,1,.36,1)` (o `expo.out`) de 600 a 1100 ms; microinteracciones de 150 a 250 ms; resorte con `back.out(1.4)` o `cubic-bezier(.34,1.45,.64,1)`.
- Con `prefers-reduced-motion` se muestran los estados finales, sin pin, sin entrada y sin cortina.
- **Entrada (portada):** solo en la primera visita de la sesión (`HeroIntroGate` + `sessionStorage`). La bola del cono se llena, «ROSINELDA» crece hasta su lugar y queda detrás de la copa. Si el JS falla, se retira sola a los 6 s.
- **Cortina de goteo:** cubre en unos 0,6 s, navega y revela en unos 0,7 s. Atrás y adelante del navegador no se animan.

- Tokens: `src/components/site/motion/tokens.ts` (`EASE`, `GSAP_EASE` y `DUR`) y sus equivalentes CSS (`ease-out-expo`, `ease-out-soft` y `ease-pop`). Ninguna curva ni duración se escribe a mano.
- Títulos de página: `SplitHeading` (SplitText con máscara, por letra en escritorio y por palabra en el celular).

## Productos
- `ProductTile`: sin marco de tarjeta, con una esquina de 40px que rota según la posición. Al pasar el mouse, un disco amarillo crece detrás y la imagen sube; la caja no se mueve. Todo el tile es un solo enlace.
- `Sticker`: etiqueta plana amarilla con texto marrón, sin rotación; se sella una vez al entrar en pantalla (escala .8 a 1, `back.out`) y con reduced motion queda estática. Máximo una por tarjeta y solo si el dato existe (`destacado`, `etiqueta` de la promoción).

## Navegación
- **Escritorio:**
  - Arriba van el logo, el tema, «Pedir» (B1) y «Menú».
  - **Menú (M4 + M1):** al abrirlo, la página (`<main>` y el footer) se corre a un lado y debajo aparece un índice oscuro, rayado y numerado del 01 al 06. La copa de vista previa cambia al pasar el mouse por cada enlace.
  - El header, el dock y el overlay de la transición quedan fuera del elemento que se mueve.
  - Al abrir se detiene Lenis. Esc cierra, el foco queda atrapado en el menú y el botón lleva `aria-expanded`.
  - Con reduced motion, el índice aparece sin el deslizamiento.
- **Celular:** un dock inferior con Inicio, Sabores, Menú y Visítanos, más una barra superior con el logo y «Menú».

## Secciones (Swiss)
- **Banda (B1):** dos filas de sabores que aceleran y se inclinan (±8° como máximo) según la velocidad del scroll.
- **Índice de sabores (B2):** una lista gigante sobre oscuro con la copa que sigue al cursor; en táctil, la copa aparece en la fila tocada.
- **Títulos (E1):** suben línea por línea detrás de una máscara.
- **Cifras (E2):** cuentan sobre un bloque oscuro. Productos y sabores salen de la BD; el año sale de la constante `FOUNDED`.
- **De grilla a detalle (E3):** el tile crece con Flip hasta una tarjeta dentro de la página (un dialog que devuelve el foco), y «Ver detalle» lleva a `/menu/[slug]`.

## Imágenes
- Se usan los recortes sin fondo (`products.imagen_recorte_url`) y, si falta, la foto en círculo. Todo pasa por `next/image` con `sizes`; solo la imagen LCP lleva `priority`.
- No se usan las imágenes «ARTES», porque traen texto impreso.

## Componentes y dónde viven
- `src/app/(site)/*`: rutas públicas. Todas son `force-dynamic` y leen `getPublicData`, así que el contenido sale de la base de datos.
- `src/components/site/`: secciones (`hero`, `flavors-pinned`, `story-gallery`, `favorites`, `menu`, `builder`, `promos`, `visit`), navegación (`site-header`), transición, botón y `motion/` (smooth scroll y hooks).
- `src/app/panel/*`: panel interno, con la escala `.panel-root` de `globals.css`.

## Calidad
- `npm test`: dominio, servidor y API.
- `npm run e2e`: accesibilidad con axe y revisión responsive en 390, 820 y 1440.
- `npm run lhci`: presupuesto de Lighthouse.
- Antes de un PR de interfaz se revisa contra `docs/ui-rules.md`.
