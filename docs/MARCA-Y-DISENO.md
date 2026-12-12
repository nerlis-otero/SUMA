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

- Fuente: Plus Jakarta Sans (`next/font/google`, variable `--font-brand` en `src/app/layout.tsx`), pensada para lectura grande en sol.
- Botones e inputs por defecto: 44 px de alto (`h-11`); `lg` 48 px. Los `<select>` nativos usan la clase única `src/components/ui/select-class.ts`.
- El reciclador ve su beneficio en COP: estimado en vivo en el formulario de entrega (peso × precio de la ruta) y acumulado en `/reciclador/rutas` y `/reciclador/progreso` (solo material aprobado, calculado desde `offer.price_per_kg`).

## Patrones reutilizables

- `EmptyState` (`src/components/feedback/EmptyState.tsx`): estados vacíos de listas y paneles.
- Navegación por rol: `CompanyNav` resuelve el icono por último segmento de ruta y marca `aria-current="page"`; en móvil es franja horizontal con targets de 44 px y scroll con snap.
- Fotos en formularios de campo: compresión a 4 MB, **vista previa con botón Quitar** y revocación de object URLs (`collection-form.tsx`, `report-spot-form.tsx`).
