# Sistema de diseño · La Rosinelda

Fuente única para quien toque la interfaz. Si una decisión no está aquí, se agrega aquí antes de implementarla.
Reglas de detalle (botones, etiquetas, espaciado, copy): [`docs/ui-rules.md`](ui-rules.md). La marca manda sobre cualquier regla genérica.

## Marca
- Logo: `public/brand/rosinelda-logo.svg`, siempre como imagen. El nombre gigante de la portada es tipografía y no reemplaza al logo.
- Tipos: **Myriad Pro Bold** (`font-display`), para títulos, navegación, botones y precios grandes. **Open Sans** (`font-sans`), para el texto.
- Colores (tokens en `src/app/globals.css`): marrón `#61340E`, rojo `#BB1F34`, amarillo `#FBD356`, celeste `#7DCBE3`, beige `#D9C090`, café `#875C38` y crema `#FFF4E3`.
  - Sobre amarillo, celeste, beige o crema el texto va en marrón; sobre rojo o marrón, en crema.
  - El amarillo nunca se usa como texto sobre fondo claro.

## Sistema suizo (vigente desde el 13-dic)
- **Grilla:** 12 columnas (`.grid-12`), texto alineado a la izquierda y en bandera (nunca justificado), con un máximo de 65ch.
- **Escala:** tres tamaños de título en Myriad (display, H2 y H3); nada intermedio.
- **Paleta por uso:**
  - **Crema:** alrededor del 50% de la página; es el fondo de todo el cuerpo del sitio.
  - **Café casi negro** (`--blk`, alrededor del 25%): bloques oscuros con texto crema.
  - **Celeste y beige:** se alternan en las bandas.
  - **Rojo** (menos del 5%): solo acción principal y precio.
  - **Amarillo** (menos del 5%): solo etiquetas.
  - El rojo y el amarillo nunca se tocan.
- **Bloques:** un bloque oscuro junto a una foto real a sangre, con esquinas rectas. De aquí sale el peso "de prestigio".
- **Grano:** sutil (opacidad .11), **por elemento**: `.grain` es ruido oscuro para fondos claros y `.grain-dark` es ruido claro para bloques oscuros. Sin modo de mezcla, porque `soft-light` no se ve sobre café. Nunca es una capa fija a pantalla completa ni va sobre fotos o texto pequeño.

## Color por página (acento)
El cuerpo de todas las páginas es crema. El color de cada página o sabor solo aparece en el encabezado de página (`PageBand`), en las bandas y en la cortina de goteo.

| Ruta | Acento |
|---|---|
| `/` | sin acento (crema, con bloques café) |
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
- Precios: Myriad con `tabular-nums` y siempre con IVA incluido (`priceLabel`).
- Sin etiquetas (eyebrows) en mayúsculas con tracking sobre los títulos. Una etiqueta solo se usa cuando dice algo (categoría o estado).

## Botones
- **Primario (B1):** píldora de 52px de alto, Myriad 17px, con un círculo que lleva una flecha; la flecha gira -45° al hacer hover y el botón se escala a .97 al presionarlo. Va uno por vista (`src/components/site/button.tsx`).
- **Secundario:** contorno o enlace de texto. La flecha solo aparece donde indica dirección.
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
- `Sticker`: etiqueta rotada, máximo una por tarjeta y solo si el dato existe (`destacado`, `etiqueta` de la promoción).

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
