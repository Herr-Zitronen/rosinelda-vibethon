# La Rosinelda · Gestión y sitio promocional

Aplicación web para **La Rosinelda**, heladería, frutería y cafetería de Ibarra (desde 1988). Es una sola app responsiva con dos caras:

- **Gestión**: punto de venta táctil, pago simulado, facturación con numeración secuencial, inventario por recetas, panel de gestión y acceso por rol.
- **Promoción**: sitio público con el menú, las promociones y los datos de contacto, alimentado en vivo desde la base de datos.

> VibeThon 2026 · IEEE Computer Society UTN SBC · Reto Rosinelda

| | |
|---|---|
| **Producción** | https://rosinelda-vibethon-mauve.vercel.app |
| **Panel** | https://rosinelda-vibethon-mauve.vercel.app/login |
| **CI** | GitHub Actions (typecheck, 60 tests, migración + seed de humo y build en cada push) |

## Credenciales de demostración

| Rol | Correo | Contraseña | Puede |
|---|---|---|---|
| Administrador | `admin@rosinelda.ec` | `Rosinelda2026!` | Todo: catálogo, precios, inventario, promociones, ajustes (IVA), anular facturas |
| Cajero | `cajero@rosinelda.ec` | `Cajero2026!` | Vender, ver pedidos, consultar facturas, catálogo, inventario y panel |

**Regla de prueba de tarjetas:** toda tarjeta que **termina en `0000`** se rechaza (por ejemplo `4111 1111 1111 0000`). Cualquier otra de 12 a 19 dígitos se aprueba.

---

## Stack

| Capa | Tecnología | Por qué |
|---|---|---|
| Frontend + backend | **Next.js 15** (App Router, Route Handlers como API) + TypeScript | Un solo proyecto desplegado en Vercel, como piden las bases |
| Base de datos | **Turso** (libSQL) + **Drizzle ORM** | Esquema tipado, migraciones versionadas en `drizzle/` y `batch()` atómico para las ventas |
| Imágenes | **Vercel Blob** | Fotos oficiales del Drive optimizadas a WebP con `sharp` (`scripts/prepare-images.mts`), más las subidas desde el panel |
| UI | Tailwind CSS v4, framer-motion, lucide-react | Tokens de marca en `src/app/globals.css` y animaciones del Vibe Pack |
| Motion del sitio | **GSAP + ScrollTrigger** y **Lenis** | Storytelling con scroll (secciones fijadas, scrub) y scroll suave; GSAP es gratuito desde la 3.13 y Lenis es MIT |
| Validación | Zod | Toda entrada de la API se valida en el servidor |
| Autenticación | JWT firmado (`jose`) en cookie httpOnly + bcrypt | Sin servicios externos; los roles se verifican en **cada** route handler y en el middleware |
| Tests | Vitest sobre libSQL real (archivo temporal) | Los tests usan el mismo motor que Turso, no mocks |
| CI/CD | GitHub Actions + integración Git de Vercel | Cada push a `main` se prueba y se despliega |

La app no consume APIs externas: todos los datos salen de su propio backend. El mapa del local es un iframe de Google Maps.

## Identidad visual y Vibe Pack

- **Logo** SVG oficial (`public/brand/rosinelda-logo.svg`). Se usa siempre como imagen; nunca se reescribe "Rosinelda" con una fuente.
- **Paleta** con los HEX exactos de la guía visual: base `#61340E` · `#BB1F34` · `#FBD356`, más `#875C38`, `#D9C090`, `#7DCBE3` y `#FFFFFF`. El amarillo se usa como fondo con texto marrón, nunca como texto sobre blanco, para que el contraste sea legible. El rojo queda reservado para las llamadas a la acción.
- **Tipografía**: Myriad Pro Bold, el archivo entregado por la organización, en títulos, menús y botones. Open Sans en el texto corrido.
- **Interacciones**:
  1. **Menú lateral animado** en el panel. Se colapsa con un resorte en escritorio y se abre como drawer arrastrable en el celular.
  2. **Modo oscuro** con transición animada, en toda la app.
  3. **Parallax** en la portada del sitio público.

## Diseño y motion: "El Cono Eterno"

El sitio público cuenta la historia de la heladería mientras se hace scroll. Todo el contenido de negocio (productos, precios, sabores, promociones, horarios) sale de la base de datos; solo el arte decorativo es estático.

1. **Portada.** La Copa Rosinelda recortada flota sobre celeste. Al hacer scroll gira y se acerca, otras tres copas orbitan a distinta velocidad y el titular aparece línea por línea. Un divisor SVG que "gotea" da paso a la siguiente sección.
2. **Sabores fijados.** La sección se queda fija y cada sabor de la base tiñe el fondo y la bola del cono con su color (mora rojo, maracuyá amarillo, coco celeste, chocolate marrón).
3. **1988 → hoy.** Galería horizontal con la historia del local.
4. **Favoritos.** Tarjetas con inclinación 3D que siguen al mouse, con el producto recortado y el precio con IVA.
5. **Arma tu helado.** Las bolas elegidas caen con un resorte y se apilan en el cono, con el precio en vivo.
6. **Marquesina**, promociones con revelado por `clip-path`, mapa y horarios, y un pie de página marrón con borde que gotea.

Las fotos del producto se recortaron con un modelo de eliminación de fondo que corre en local (`scripts/cutout-images.mts`) y se guardan en Vercel Blob. Cada producto tiene un campo opcional `imagen_recorte_url` que se puede editar desde el catálogo.

**Principios de motion**

- Lenis + ScrollTrigger se encargan del scroll; framer-motion, del estado y el hover de los componentes. Cada librería tiene un solo trabajo.
- Solo se animan `transform`, `opacity` y `clip-path`. Las entradas usan `cubic-bezier(.22,1,.36,1)` de 600 a 900 ms, y las microinteracciones de 150 a 250 ms.
- Con `prefers-reduced-motion` se muestran los estados finales, sin secciones fijadas. En pantallas táctiles el scroll es nativo y se fijan menos secciones.

**Escala tipográfica e iconos (Apple HIG)**

- H1 `clamp(2.75rem,7vw,7rem)` con interlineado .95. El texto corrido va de 17 a 18 px con interlineado 1.6.
- Los precios usan cifras tabulares.
- Iconos de 20 px en línea y de 24 px en la navegación, con trazo 1.75. Las áreas táctiles miden al menos 44 px.

**El panel** tiene transiciones entre páginas (fade de 200 ms). En el POS, el producto vuela al carrito, el contador rebota y el total se anima. Los estados vacíos son consistentes y el login tiene una composición de marca.

## Mapa de la base de datos

```mermaid
erDiagram
    users ||--o{ sales : "registra"
    users ||--o{ payment_attempts : "cobra"
    users ||--o{ stock_movements : "mueve"
    categories ||--o{ products : "agrupa"
    products ||--o{ recipe_items : "receta"
    insumos ||--o{ recipe_items : "se usa en"
    insumos ||--o{ stock_movements : "historial"
    customers ||--o{ sales : "compra"
    sales ||--|{ sale_items : "detalle"
    products ||--o{ sale_items : "vendido como"
    sales ||--o{ payment_attempts : "cerrada por (aprobado)"
    sales ||--|| invoices : "factura"
    sales ||--o{ stock_movements : "descuenta / devuelve"
    products ||--o{ promotions : "promociona"

    products {
        int id PK
        int category_id FK
        text nombre
        int precio_cents
        text imagen_url
        bool activo
        bool destacado
    }
    insumos {
        int id PK
        text nombre
        text unidad
        int stock "CHECK >= 0"
        int stock_minimo
    }
    recipe_items {
        int product_id PK
        int insumo_id PK
        int cantidad
    }
    sales {
        text id PK
        int subtotal_cents
        int descuento_cents
        int base_cents
        int iva_rate_bp
        int iva_cents
        int total_cents
        int turno
        text estado
        text estado_pedido
    }
    sale_items {
        int id PK
        text sale_id FK
        int product_id FK
        text nombre_snapshot
        int precio_unit_cents
        int cantidad
    }
    payment_attempts {
        text id PK
        text sale_id FK "NULL si rechazado"
        text metodo
        int monto_cents
        int vuelto_cents
        text tarjeta_last4
        text referencia
        text estado
    }
    invoices {
        text id PK
        int numero UK
        text sale_id UK
        text cliente_nombre
        text metodo_pago
        text estado
        text motivo_anulacion
    }
    stock_movements {
        int id PK
        int insumo_id FK
        text tipo
        int cantidad "con signo"
        text sale_id FK
    }
    settings {
        text key PK
        text value
    }
    counters {
        text name PK
        int value
    }
```

### Decisiones de diseño

- **Dinero en centavos enteros.** Los precios no incluyen IVA. El descuento se aplica antes del IVA y el IVA se calcula como `round_half_up(base × tasa_bp / 10000)`. La tasa vive en `settings` (15 % por defecto, configurable) y queda **congelada en cada venta** (`iva_rate_bp`), así una factura antigua no cambia si cambia el IVA.
- **Snapshots** del nombre y el precio en `sale_items`. Si un producto se edita después, la factura histórica sigue igual.
- **La integridad la garantiza la base de datos, no solo el código:**
  - `CHECK (stock >= 0)` en `insumos`.
  - `CHECK total = base + iva` y `CHECK base = subtotal - descuento` en `sales`.
  - `CHECK (estado = 'aprobado') = (sale_id IS NOT NULL)` en `payment_attempts`: no puede existir un pago aprobado sin venta, ni uno rechazado que cierre una venta.
  - `UNIQUE (numero)` en `invoices`.
- **Recetas** (`recipe_items`): cada producto declara qué insumos consume y en qué cantidad, en gramos, mililitros o unidades.
- **`stock_movements`** es un libro mayor con signo (ingreso, salida_venta, entrada_anulacion, ajuste). Al anular se devuelve exactamente lo que salió por esa venta, no lo que diga la receta actual.
- **`counters`** genera el número de factura secuencial dentro de la misma transacción de la venta. Ese número se muestra como `001-001-000000123`.

## Cómo funciona una venta

`POST /api/checkout` es la única ruta que escribe ventas (`src/server/checkout.ts`):

1. Valida el pedido con Zod y **vuelve a cotizar contra la base**. Los precios del cliente se ignoran, así que un cambio de precio aplica en la siguiente venta.
2. Calcula el consumo de insumos por receta y **rechaza la venta si falta stock**. En ese caso no escribe nada.
3. Evalúa el pago simulado:
   - Efectivo: el monto recibido tiene que ser mayor o igual al total; calcula el vuelto.
   - Tarjeta: se rechaza si termina en `0000`.
   - Transferencia: exige un número de referencia.
4. **Rechazado** → solo se guarda el intento en `payment_attempts` y la venta no se crea.
5. **Aprobado** → se ejecuta **un único `batch` atómico de libSQL** que escribe la venta, su detalle, el pago aprobado, la factura con su número secuencial, los movimientos de stock y el descuento de insumos. Si cualquier sentencia falla (por ejemplo, otra caja vendió lo último y el `CHECK` de stock salta), **no se guarda nada**.

La **anulación** (`src/server/void.ts`) exige un motivo, devuelve el stock y es idempotente: una segunda anulación responde 409 y no devuelve stock dos veces. Los números de factura no se reutilizan.

El panel calcula **"hoy" en hora de Ecuador** (UTC-5), aunque Vercel corra en UTC. Así una venta de las 23:30 no cae en "mañana".

## Módulos

| # | Módulo | Dónde |
|---|---|---|
| 1 | Catálogo: sabores, conos, copas, toppings y bebidas con precio, categoría, imagen, activo/inactivo y receta | `/panel/catalogo` |
| 2 | Punto de venta táctil con descuentos y subtotal, IVA y total al centavo | `/panel/pos` |
| 3 | Pago simulado: efectivo con vuelto, tarjeta con regla de prueba y transferencia con referencia; cada intento queda guardado | `/panel/pos` |
| 4 | Facturación secuencial con cliente o «Consumidor final», impresión y anulación con motivo | `/panel/facturas` |
| 5 | Inventario: insumos, ingresos, salida automática por venta, alerta de stock bajo, sugerencia de reposición e historial | `/panel/inventario` |
| 6 | Panel de gestión: ventas del día, más vendidos, stock bajo, totales por forma de pago, ventas por hora, helado del día | `/panel/dashboard` |
| 7 | Acceso por rol: administrador y cajero | `/login` |
| 8 | Sitio promocional: presentación, menú, promociones, constructor de helado, contacto y mapa | `/` |

**Extras:**
- Pantalla de pedidos para cocina (preparando → listo → entregado).
- Ticket con número de turno y QR.
- «Helado del día», calculado con los sabores más vendidos de los últimos 7 días, junto con los sabores que conviene impulsar con una promo.
- Constructor «Arma tu helado» con precio en vivo.
- Esqueletos de carga y mensajes de error claros en todas las pantallas.

## Probar en local

```bash
npm install
cp .env.example .env.local      # o: vercel env pull .env.local
# Sin Turso se puede usar SQLite local: TURSO_DATABASE_URL=file:local.db
npm run db:migrate              # aplica drizzle/*.sql
npm run db:seed                 # catálogo, insumos, recetas, usuarios, promos y 7 días de ventas
npm run dev                     # http://localhost:3000
npm test                        # 60 tests (dominio, servidor y rutas HTTP)
```

**Calidad end-to-end** (Playwright + axe + Lighthouse, ver `e2e/` y `lighthouserc.json`):

- `e2e/a11y.spec.ts`: axe (WCAG 2 A/AA) en `/`, `/menu`, `/sabores`, `/visitanos`, `/login` y `/panel/dashboard` (admin), en claro y oscuro; falla con violaciones *serious* o *critical*.
- `e2e/responsive.spec.ts`: humo responsive en 390, 820 y 1440 px: status 200, un solo `h1`, sin desbordamiento horizontal ni errores de consola; adjunta capturas de página completa al reporte (sin comparación de píxeles).
- Presupuesto Lighthouse (móvil) en `/` y `/menu`: accesibilidad >= 0.95 (error); rendimiento >= 0.8, buenas prácticas y SEO >= 0.9 (aviso).
- Local: `npm run build && npm run e2e` (levanta `next start`; con `BASE_URL=https://...` prueba un despliegue sin servidor local) y `npm run lhci`. En CI corre como segundo job `e2e` y sube `playwright-report` y `.lighthouseci`.

El seed genera el historial de ventas **con el mismo `checkout()` de producción**. Los datos de demostración pasan por las mismas reglas que una venta real.

### Prueba guiada para el jurado

1. Entra como **admin** y cambia el precio de «Copa Rosinelda» en Catálogo. El nuevo precio aparece al instante en `/` y en el POS.
2. Entra como **cajero** en el POS y agrega 2 «Copa Rosinelda».
3. Cobra con la tarjeta `4111 1111 1111 0000`: el pago se **rechaza**, no se crea factura y el intento queda registrado.
4. Cobra en efectivo con $20: sale el ticket con turno, el QR y la factura N.
5. En Inventario → Historial verás la salida por venta de cada insumo de la receta.
6. Como **admin**, anula la factura con un motivo: el stock vuelve y el número N no se reutiliza.
7. Revisa el Panel de gestión: las cifras coinciden con las ventas registradas.
8. Como **cajero**, intenta editar un producto: la API responde **403**.

## Tests

| Archivo | Qué cubre |
|---|---|
| `tests/domain/*` | Totales al centavo y redondeo del IVA, descuentos, reglas de pago, consumo por recetas, día de Ecuador |
| `tests/server/checkout.test.ts` | Venta completa, pago rechazado sin venta, stock insuficiente sin escrituras, números secuenciales, precio vigente, productos inactivos, turnos |
| `tests/server/void.test.ts` | Anulación con devolución de stock, motivo obligatorio, idempotencia, números no reutilizados |
| `tests/server/reports.test.ts` | Las cifras del panel coinciden con las ventas, sin contar anuladas ni rechazadas; corte de día en hora de Ecuador |
| `tests/api/routes.test.ts` | Route handlers reales con sesión JWT: 401 sin sesión, 403 del cajero en catálogo, inventario, ajustes y anulación, flujo venta → anulación por HTTP |

El desarrollo siguió **TDD**: en el historial de commits los tests se suben primero en rojo (`test(...): ... (red)`) y la implementación después, en verde.

## Uso de inteligencia artificial

El proyecto se construyó con **Claude Code** como asistente de desarrollo, con un flujo de orquestación:

- **Planificación.** A partir de las bases oficiales, la guía visual y las aclaraciones del organizador, se armó un plan priorizado por el filtro de admisión. Se detectaron riesgos que vienen de las bases:
  - Vercel es obligatorio.
  - Una venta debe guardarse completa o no guardarse.
  - El "hoy" del panel tiene que calcularse en hora de Ecuador.
  - Los precios no pueden quedar en caché.
- **Núcleo con TDD.** Primero se escribieron las especificaciones (tests en rojo) del dominio (dinero, IVA, pagos, recetas) y del checkout atómico; después, la implementación mínima hasta dejarlos en verde. El modelo de datos y las reglas de integridad se diseñaron y revisaron a mano.
- **Agentes en paralelo.** Con el esquema y el dominio ya congelados, las pantallas se repartieron entre subagentes con especificaciones precisas: POS, facturas y pedidos, administración, panel y sitio público. Cada uno tenía sus propios archivos y debía pasar typecheck y tests. El agente principal revisó, integró y desplegó.
- **QA visual.** Un agente recorrió la app con Playwright en celular, tablet y escritorio, en modo claro y oscuro, y corrigió problemas de diseño y accesibilidad.
- **Verificación humana.** Se probó contra producción la venta completa, el pago rechazado, la anulación y los permisos por rol, además del CI en cada push.

La IA aceleró la escritura de código y la exploración de diseño. Las decisiones de arquitectura, el esquema, las reglas de negocio y las pruebas de aceptación se validaron con tests automatizados y revisión manual.

## Estructura

```
src/
  domain/   lógica pura y probada: pricing, payment, stock, dates, invoice-number
  db/       schema.ts (Drizzle), client.ts, seed-images.json
  server/   checkout, void, reports, permissions, session, settings, public
  app/      /, /login, /panel/*, /api/*
  components/  site/ (sitio público), theme-toggle
drizzle/    migraciones SQL
scripts/    migrate, seed, prepare-images
tests/      domain/, server/, api/
```

---

Facturas y pagos son **simulados**: comprobantes internos de demostración, sin conexión con el SRI. Los RUC y cédulas son ficticios y no se guardan datos reales de tarjetas: solo los últimos 4 dígitos.
