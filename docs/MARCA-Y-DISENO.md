# Marca y diseño frontend

## Kit de marca integrado

Del ZIP `SUMA-marca.zip` se conservaron en el repo solo los archivos que la web necesita:

| Archivo en repo | Uso |
|---|---|
| `public/marca/suma-logo-horizontal.svg` | Cabeceras (landing, panel móvil, impacto, lote) |
| `public/marca/suma-logo-principal.svg` | Sidebar de escritorio (vertical) |
| `public/marca/suma-icono.svg` | Emblema flotante, avatar, `EmptyState` |
| `public/marca/suma-*-blanco.svg` | Variantes para fondos oscuros (prop `tone="white"`) |
| `public/marca/favicon/*` + `src/app/favicon.ico` | Favicon y touch icons oficiales |
| `SUMA-hoja-de-marca.png`, PDF y PNG grandes | No se versionan: son maestros de imprenta, no los necesita la web |

Componente único de acceso: `src/components/brand/SumaLogo.tsx` (`SumaLogo` / `SumaMark`).
No se recolorea, deforma ni rota el logo (reglas del `LEEME-marca.md` del kit).
Tamaño mínimo en pantalla: 90 px de ancho para el logo completo; el icono solo, 24 px.

## Color: marca vs UI accesible

- Colores de marca: azul SUMA `#5798D7` y verde lima `#B9C255`. Se usan en el logo y en detalles decorativos grandes.
- Esos dos tonos **no** cumplen contraste AA con texto blanco encima (3,05:1 y 1,92:1), así que los tokens de interfaz son derivados accesibles definidos en `src/app/globals.css`:
  - `--primary: #1E6CB8` (5,4:1 con blanco) — acciones principales de empresa/organización.
  - `--success: #447A0E` → `--success-dark: #33590A` (5,2:1 con blanco) — CTA de acción del reciclador/avistador.
  - `--brand` / `--brand-lime` quedan disponibles como tokens para decoración.
- Jerarquía de botones (`src/components/ui/button.tsx`): `brand` = azul (publicar, aceptar, enviar lote), `cta` = gradiente verde accesible (registrar entrega, reportar foco, entrar/registrarse), `success` = verde sólido. Nunca mezclar gradientes hex a mano en los componentes.

## Tipografía y targets

- Fuente: Inter (`next/font/google`, variable `--font-brand` en `src/app/layout.tsx`), pensada para lectura grande en sol.
- Botones e inputs por defecto: 44 px de alto (`h-11`); `lg` 48 px. Los `<select>` nativos usan la clase única `src/components/ui/select-class.ts`.
- El reciclador ve su beneficio en COP: estimado en vivo en el formulario de entrega (peso × precio de la ruta) y acumulado en `/reciclador/rutas` y `/reciclador/progreso` (solo material aprobado, calculado desde `offer.price_per_kg`).

## Motion

Regla general: el movimiento informa (llegada, cambio de estado, confirmación) y hay un solo momento orquestado por pantalla. La interfaz de uso diario se mantiene rápida: menos de 300 ms.

- **Tokens** en `src/components/motion/tokens.ts`. Las curvas son enter `[0.22, 1, 0.36, 1]`, move y expo out. Las duraciones son 160, 260, 420 y 700 ms, y el escalonado es de 40 ms.
- **`MotionProvider`** (layout raíz) aplica `MotionConfig reducedMotion="user"`. Con reduced-motion, motion conserva la opacidad y quita el desplazamiento. El CSS tiene además su propio override global.
- **`PageTransition`** (dentro de `CompanyShell`): fundido corto en cada cambio de ruta. El encabezado (`suma-rise`) y las grillas (`suma-stagger`) ya traen su propia subida.
- **Pestaña activa del menú**: es una pastilla con `layoutId` que se desliza con resorte (`SPRING_SNAPPY`), en el sidebar y detrás del icono de la barra inferior móvil.
- **Clases CSS** en `globals.css`, que sirven en Server Components:
  - `suma-rise`, `suma-pop`, `suma-fade`: entradas.
  - `suma-stagger`: en el contenedor de una grilla, escalona a sus hijos.
  - `suma-grow-x` / `suma-grow-y`: barras de avance y podio.
  - `suma-shimmer`: esqueletos de carga.
  - `suma-shake`: errores de formulario. Usar `key={error}` para que se repita.
  - `suma-lift`: solo para tarjetas clicables completas.
- **Portada**: `HeroTitle` (palabra por palabra), `HeroFade` y `HeroMedia` (la foto se revela con clip-path) en `src/components/motion/HeroEntrance.tsx`. `Reveal` revela una vez al hacer scroll.
- **Guía de bienvenida** (`OnboardingPanel`): los pasos se deslizan en la dirección de avance y el punto activo se desplaza con resorte.
- **Botones de envío**: `Spinner` (`src/components/feedback/Spinner.tsx`) junto al texto en gerundio ("Enviando…").
- **No hacer**: animar `width`/`height`/`top`/`left`, usar `transition: all`, sumar hover-lift a tarjetas que no son clicables, o escalonar un contenedor que ya entra animado.

## Móvil primero

El reciclador usa la app en campo, con el teléfono en una mano. Reglas:

- Probar a 320 y 360 px. Ninguna página puede ensanchar el viewport: un hijo de grilla con texto `truncate` necesita `min-w-0` (ya incluido en `suma-stagger`).
- Objetivos táctiles de 44 px como mínimo, también en enlaces como "Cómo llegar" y en los códigos de lote.
- Las tablas de más de tres columnas se muestran como **lista apilada** en móvil (`sm:hidden` / `hidden sm:block`). Ejemplos: "Mis entregas" y "Rutas asignadas".
- La foto se elige con `PhotoPickerLabel` (zona táctil grande) sobre un `<input type=file className="peer sr-only">`.
- Los diálogos largos son **hoja inferior** en móvil (ver `OnboardingPanel`), con scroll interno y CTA a ancho completo.
- Los mapas usan `MAP_HEIGHT` (46svh en móvil) para dejar franja de scroll, porque en táctil el mapa captura el arrastre.

## Patrones reutilizables

- `EmptyState` (`src/components/feedback/EmptyState.tsx`): estados vacíos de listas y paneles.
- Navegación por rol: `CompanyNav` resuelve el icono por último segmento de ruta y marca `aria-current="page"`. En móvil es una **barra inferior fija** (hasta 6 secciones, etiquetas cortas en `SHORT_LABELS`, respeta `safe-area-inset-bottom`); la cabecera móvil queda solo con logo, ayuda, rol y Salir.
- Fotos en formularios de campo: compresión a 4 MB, **vista previa con botón Quitar** y revocación de object URLs (`collection-form.tsx`, `report-spot-form.tsx`).
- Formularios con `useActionState`: añadir `onSubmit` de `useSubmitKeepingValues` (`src/lib/use-submit-keeping-values.ts`) junto a `action={formAction}`. Sin él, React 19 vacía los campos no controlados (y el archivo elegido) aunque la acción devuelva un error. Si el formulario debe limpiarse tras un envío correcto, el componente lo hace al ver `ok`.
- Acciones que no se deshacen (rechazar, cancelar, aceptar oferta, enviar lote, confirmar recepción): `ConfirmSubmit` (`src/components/feedback/ConfirmSubmit.tsx`) abre un diálogo con el resumen y un verbo concreto antes de enviar el formulario.
- Focos en el mapa: el estado se distingue por color y forma (`spotGlyphSvg` y `SpotGlyph` en `src/features/map`), nunca solo por color.
- Colores: usar los tokens (`text-foreground`, `text-muted-foreground`, `ring-border`, `text-primary`…). El foco es un anillo sólido `ring-ring` (5:1); no bajar su opacidad.
