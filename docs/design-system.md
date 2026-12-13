# Sistema de diseño · La Rosinelda

Fuente única para quien toque la interfaz. Si una decisión no está aquí, se agrega aquí antes de implementarla.
Reglas de detalle (botones, etiquetas, espaciado, copy): [`docs/ui-rules.md`](ui-rules.md). La marca manda sobre cualquier regla genérica.

## Marca
- Logo: `public/brand/rosinelda-logo.svg`, siempre como imagen. El nombre gigante de la portada es tipografía y no reemplaza al logo.
- Tipos: **Myriad Pro Bold** (`font-display`), para títulos, navegación, botones y precios grandes. **Open Sans** (`font-sans`), para el texto.
- Colores (tokens en `src/app/globals.css`): marrón `#61340E`, rojo `#BB1F34`, amarillo `#FBD356`, celeste `#7DCBE3`, beige `#D9C090`, café `#875C38` y crema `#FFF4E3`.
  - Sobre amarillo, celeste, beige o crema el texto va en marrón; sobre rojo o marrón, en crema.
  - El amarillo nunca se usa como texto sobre fondo claro.

## Color por página y por sabor (C2)
| Ruta | Color | Tinta |
|---|---|---|
| `/` | escenas que rotan: rojo, amarillo, celeste, marrón | crema / marrón |
| `/sabores` | rojo | crema |
| `/menu` | amarillo | marrón |
| `/menu/[slug]` | color del producto (`flavor-theme.ts`) | según el fondo |
| `/arma-tu-helado` | celeste | marrón |
| `/historia` | marrón | crema |
| `/visitanos` | beige | marrón |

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
- En escritorio, el logo, el tema, «Pedir» (B1) y «Menú», que abre un overlay rojo a pantalla completa en círculo desde el botón. Los enlaces ruedan al hacer hover.
- En el celular hay un dock inferior con Inicio, Sabores, Menú y Visítanos, más una barra superior con el logo y «Menú».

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
