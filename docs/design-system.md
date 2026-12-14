# Sistema de diseño · La Rosinelda

Fuente única para quien toque la interfaz. Si una decisión no está aquí, se agrega aquí antes de implementarla.
Reglas de detalle (botones, etiquetas, espaciado, copy): [`docs/ui-rules.md`](ui-rules.md). La marca manda sobre cualquier regla genérica.

## Marca
- Logo: `public/brand/rosinelda-logo.svg`, siempre como imagen. El nombre gigante de la portada es tipografía y no reemplaza al logo.
- Tipos: **Myriad Pro Bold** (`font-display`), para títulos, navegación, botones y precios grandes. **Open Sans** (`font-sans`), para el texto.
- **Paleta oficial (solo estos 7 HEX, sin derivados):** blanco `#FFFFFF` (fondo principal), marrón `#61340E` (texto y acentos de marca), café `#6D4627` (texto secundario y detalles), beige `#D9C090`, rojo `#BB1F34` (acciones y precio), amarillo `#FBD356` (etiquetas) y celeste `#7DCBE3`. Tokens en `src/app/globals.css`.
- **Reglas de contraste** (se verifican con `node scripts/_contrast.mjs`):
  - Nunca blanco sobre amarillo, celeste o beige; nunca marrón sobre rojo; nunca amarillo como texto sobre blanco; el rojo y el amarillo no se tocan.
  - Sobre amarillo, celeste y beige el texto va en marrón (`#61340E`), café (`#6D4627`) o café oscuro (`#36271E`); sobre rojo, marrón, café o café oscuro, en blanco.
  - Rojo sobre beige solo en texto grande (AA-grande).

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
- **Café oscuro** `--ink #36271E` (mismo tono que #61340E, oscurecido): usado como `--fg`, en botones-placa, bordes de fichas y bloques grandes (menú, índice de sabores, footer, bloque de portada y telón de entrada), por pedido explícito, para dar más contraste. Fuera de eso, solo los 7 HEX.
- **Bandas:** el celeste y el beige siempre se separan con blanco.
- **Sin modo oscuro:** el sitio y el panel van solo en claro.
- **Grano:** marcado (opacidad .18), **por elemento**: `.grain` es ruido oscuro para fondos claros y `.grain-dark` es ruido claro para bloques oscuros. Sin modo de mezcla, porque `soft-light` no se ve sobre café. Nunca es una capa fija a pantalla completa ni va sobre fotos o texto pequeño.

## Color por página (acento)
El cuerpo de todas las páginas es blanco. El color de cada página o sabor solo aparece en el encabezado de página (`PageBand`), en las bandas y en la cortina de goteo.

| Ruta | Acento |
|---|---|
| `/` | sin acento (blanco, con bloques café oscuros) |
| `/menu` | amarillo (incluye el índice de sabores, `#sabores`) |
| `/menu/[slug]` | color del producto (`flavor-theme.ts`) |
| `/pedido` | celeste |
| `/visitanos` | beige (incluye «Nuestra historia», `#historia`) |

`/sabores`, `/historia` y `/arma-tu-helado` redirigen a `/menu`, `/visitanos` y `/pedido`. El acento solo aparece en la foto del encabezado de página (`PageHead`) y en campos de acento; el celeste y el beige nunca se tocan.

## Tipografía
- Roles en `globals.css`: `text-display`, `text-h2`, `text-h3`, `text-body`, `text-cta` y `text-label`. No se usan tamaños arbitrarios (`text-[Npx]`) en el sitio; si falta un rol, se agrega aquí y en `globals.css`.
- Display: `clamp(2.75rem, 7vw, 7rem)`, interlineado .95 y tracking -0.02em. Lleva `text-balance`.
- H2: `clamp(2rem, 4.5vw, 4rem)`. H3: 1.5–2.25rem.
- Cuerpo: 17–18px con interlineado 1.6 y un máximo de 65ch. Ningún texto baja de 13px.
- Precios: cifra roja `tabular-nums` dentro de una plaquita blanca con borde marrón, junto al nombre; el precio ya incluye IVA (`priceLabel`). La nota «Precios incluyen IVA.» aparece una sola vez, al pie de `/menu`. El desglose del IVA va en el carrito, el ticket y la factura.
- `SectionTitle`: regla superior de 2px marrón, etiqueta pequeña a la izquierda y un dato real (`meta`) a la derecha, y debajo el título con máscara por líneas. La etiqueta solo se usa cuando dice algo.
- Campos «Línea» (`.field-line`, login y formularios): etiqueta visible arriba, ayuda debajo, línea inferior de 2px, foco rojo, objetivo de 48px y errores en línea con `aria-describedby`.
- Microcopy cálido de Ibarra, sin datos inventados. Ej. 404: «Esta bola se derritió. Volvamos a la carta.»

## Botones
- **Placa (único estilo):** rectángulo con borde de 2px marrón, Myriad en mayúsculas y placa dura `4px 4px 0` marrón. Alto mínimo de 48px (`src/components/site/button.tsx`, clase `.plate`).
  - Primario: fondo marrón y texto blanco. Secundario: fondo blanco y texto marrón. El rojo no se usa en botones; queda solo para el precio.
  - **Sello.** Hover: se levanta (-2px, -2px, placa de 6px) y la flecha avanza 4px. Al presionar, deja una mancha de tinta café que se expande desde el punto del clic.
  - Presionado: se hunde (4px, 4px, sin placa). Carga: `loading` pone `aria-busy` y tres puntos animados. Deshabilitado: opacidad .5. Foco: contorno rojo de 3px.
  - Con reduced motion no hay desplazamientos.
  - Sin botones tipo píldora (`rounded-full`) para acciones.
- Las áreas táctiles miden al menos 44px y el foco usa `focus-visible`.

## Movimiento
- Lenis + ScrollTrigger se encargan del scroll y GSAP de las coreografías; framer-motion solo del estado de los componentes.
- Solo se animan `transform`, `opacity`, `clip-path` y colores de fondo.
- Curvas: entradas con `cubic-bezier(.22,1,.36,1)` (o `expo.out`) de 600 a 1100 ms; microinteracciones de 150 a 250 ms; resorte con `back.out(1.4)` o `cubic-bezier(.34,1.45,.64,1)`.
- Con `prefers-reduced-motion` se muestran los estados finales, sin pin, sin entrada y sin cortina.
- **Entrada «Telón con nombre»:** solo en la primera visita de la sesión (`HeroIntroGate` + `sessionStorage`). Un telón café oscuro sube, «ROSINELDA» aparece por líneas y la copa cae con rebote; dura 1,3 s. No hay dibujos de conos.
- **Portada «Capas que suben»:** la copa sube suave al hacer scroll, sin escalar ni girar; tres recortes reales a distintas profundidades, un riel con 3 favoritos y un bloque en la esquina.
- **Progreso:** en /sabores, /menu e /historia, una copa en la esquina pasa de gris a color con el scroll (`scroll-cup.tsx`).
- **Transición «Hoja»** (`transition.tsx`): la página actual se oscurece (velo café oscuro al 55 %) y se aleja un poco (escala .965); una hoja blanca con esquinas superiores redondeadas sube con el nombre de la página destino; se navega, la hoja se aplana y se desvanece y la página nueva entra 16px. Sin paneles de color sólido. Atrás y adelante no se animan.

- Tokens: `src/components/site/motion/tokens.ts` (`EASE`, `GSAP_EASE` y `DUR`) y sus equivalentes CSS (`ease-out-expo`, `ease-out-soft` y `ease-pop`). Ninguna curva ni duración se escribe a mano.
- Títulos de página: `SplitHeading` (SplitText con máscara, por letra en escritorio y por palabra en el celular).

## Productos
- **Ficha única** (`ficha.tsx`, usada por `ProductTile`, favoritos, promos, menú y pedido): esquinas rectas, borde 2px café oscuro, placa dura 4px, recorte sobre blanco, título H3, precio en placa y botón-placa cuadrado. No hay otra tarjeta en el sitio.
- **Encabezado de página** (`page-head.tsx`): bloque café oscuro con grano y título display a la izquierda, recorte a sangre sobre el color de la página a la derecha, corte recto.
- **Vitrina en vivo** (`vitrina.tsx`): reemplaza la banda de velocidad. Estado abierto/cerrado real, helado del día y sabores de hoy (agotados tachados).
- **Pedido** (`/pedido`, `order/`): pestañas «De la carta» y «Arma tu helado» (chips, sin dibujos), ticket de papel con subtotal, IVA y total, campos línea y mensaje de WhatsApp armado. Se guarda en `localStorage` (`rosinelda-pedido`) y el header muestra el contador.
- `ProductTile`: al pasar el mouse o con el foco, el recorte sale de su marco (sube y crece levemente) sobre un fondo beige que sube desde abajo. Todo el tile es un solo enlace.
- `Sticker`: etiqueta plana amarilla con texto marrón, sin rotación. Se sella una vez al entrar en pantalla y luego se desplaza ±12px con el scroll (parallax). Con reduced motion queda estática. Máximo una por tarjeta y solo si el dato existe (`destacado`, `etiqueta` de la promoción).

## Navegación
- **Escritorio:**
  - Header blanco sólido con regla inferior de 2px (sin blur): logo-sello, Inicio · Menú · Visítanos, estado abierto/cerrado, «Pedir» con contador y «Menú». Se oculta al bajar y vuelve al subir. No hay selector de tema. Los iconos son trazos propios (`icons.tsx`), no de una librería.
  - **Menú (M4 + M1):** al abrirlo, la página (`<main>` y el footer) se corre un 78% (88% en el celular), sin escalar, y debajo aparece un índice oscuro, rayado y numerado del 01 al 03. La copa de vista previa cambia al pasar el mouse por cada enlace.
  - El header, el dock y el overlay de la transición quedan fuera del elemento que se mueve.
  - Al abrir se detiene Lenis. Esc cierra, el foco queda atrapado en el menú y el botón lleva `aria-expanded`.
  - Con reduced motion, el índice aparece sin el deslizamiento.
- **Celular:** un dock inferior con Inicio, Menú, Pedido y Visítanos, más una barra superior con el logo, «Pedir» y «Menú».

## Secciones (Swiss)
- **Índice de sabores (B2):** en /menu, lista gigante sobre café oscuro. Al pasar o tocar, la fila se llena con el color del sabor desde la izquierda, el nombre avanza 16px y aparece el precio. Sin elementos que sigan al cursor. Inactivos en blanco al 70% como mínimo.
- **Títulos (E1):** suben línea por línea detrás de una máscara, en todos los tamaños de pantalla (`SplitHeading`).
- **Sin cifras ni año:** no hay contadores ni año de fundación, porque no hay un dato verificado.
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

## Cambios finales (13-dic noche)
- Portada: la marquesina con velocidad (`marquee.tsx`) sobre celeste reemplaza el índice de sabores: dos filas opuestas, nombres rellenos y en contorno alternados, recortes entre nombres, inclinación por velocidad del scroll.
- Acento oscuro principal: café oscuro `--ink #36271E` en botones-placa, bloques y bordes de fichas; `#61340E` queda para texto.
- Pie estilo hoja: `<main>` es una hoja blanca con esquinas inferiores redondeadas (única excepción a las esquinas rectas) que sube y revela el pie sticky en ink (solo desde md).
