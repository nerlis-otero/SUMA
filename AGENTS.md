# Reglas del proyecto para agentes

Proyecto: **Reciclo y gano**, MVP de hackathon (menos de 24 horas). Lee `README.md`, `docs/ARCHITECTURE.md`, `docs/FLOW.md` y `docs/SPRINTS.md` antes de empezar.

## Stack (no se cambia)

- Next.js App Router, TypeScript estricto, Tailwind, shadcn/ui.
- Supabase (Postgres, Auth, Storage, Realtime, RLS) con `@supabase/ssr`.
- react-leaflet con capa satelital Esri y OpenStreetMap.
- zod + react-hook-form (`@hookform/resolvers`), `qrcode.react`.
- `onnxruntime-web` solo en cliente, para la sugerencia de material (`src/features/material-suggestion`).
- `motion` (`motion/react`) para animaciones de interfaz, solo en componentes cliente de `src/components/motion`. Siempre respeta `prefers-reduced-motion`.
- pnpm. Despliegue en Vercel.
- Solo en desarrollo: `@electric-sql/pglite` para `pnpm sql:test` (pruebas de las migraciones sin Supabase). No se importa desde `src/`.

No agregues dependencias fuera de esta lista sin que el humano lo apruebe. Los componentes de shadcn (`pnpm dlx shadcn@latest add <componente>`) si estan permitidos.

## Arquitectura en una linea

Sin backend aparte: lecturas con `select` bajo RLS, altas simples con `insert`/`update` permitidos por RLS, y **toda transicion de estado por RPC** (`src/lib/rpc.ts`), llamada desde el servidor de Next.

## Convenciones

- UI, rutas y documentacion en espanol; codigo e identificadores en ingles.
- Sin `any`. Tipos de filas desde `src/types/database.ts`. Mientras no haya proyecto Supabase conectado se mantiene a mano con la forma exacta de `supabase gen types`; despues se regenera (ver `supabase/README.md`) y no se edita a mano.
- Server Components por defecto; `"use client"` solo para formularios, mapa y QR.
- Codigo de dominio en `src/features/<dominio>/` (`components/`, `actions.ts`, `schemas.ts`, `queries.ts`).
- Formularios: `<form action={serverAction}>` con `useActionState` para mostrar errores; react-hook-form solo si el formulario lo necesita. Las Server Actions validan con zod y devuelven `{ ok: boolean; error?: string }`.
- Frontend sobrio: componentes shadcn de `src/components/ui`, sin diseño a medida. La prioridad es que el flujo funcione.
- El mapa se importa con `next/dynamic` y `ssr: false`.
- Respeta las reglas de propiedad de archivos por worktree de `docs/SPRINTS.md`.

## Base de datos

- `supabase/migrations/0001_schema.sql` y `supabase/seed.sql` no se modifican. Un cambio va en una migracion nueva y se anuncia antes.
- Una migracion nueva se prueba con `pnpm sql:test` antes de anunciarla, y agrega sus casos a `scripts/sql-pruebas.mjs`.
- No uses la `service_role` key en la app.
- Si ves un problema del esquema, anotalo en `docs/ARCHITECTURE.md`, seccion "Observaciones del esquema".

## Reglas de git

- Trabaja solo en el worktree y la rama actuales. No crees, borres ni cambies de worktree o rama.
- **Workers de Orca:** si tu tarea trae IDs de Task y Dispatch, no ejecutes ningun comando de git que escriba (ni `add` ni `commit`); el coordinador commitea. Escribe solo en las rutas de tu tarea. No corras `pnpm build` (choca con otros workers); verifica con `pnpm exec tsc --noEmit` y `pnpm exec eslint <tus rutas>`. No corras `pnpm add` salvo que tu tarea lo diga.
- Commits frecuentes y atomicos, con el repo coherente en cada uno.
- `git add` con rutas explicitas. Nunca `git add -A`, `git add .` ni `git commit -a`. Revisa `git status` antes de commitear.
- Mensajes en espanol, imperativo, Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `build:`, `refactor:`), asunto de 72 caracteres como maximo, sin punto final.
- Ningun mensaje lleva trailers de atribucion (`Co-Authored-By`, `Claude-Session`, "Generated with ..."), ni menciona herramientas de IA. El hook `.githooks/commit-msg` los limpia; activalo con `git config core.hooksPath .githooks` si no lo esta.
- Despues de cada commit revisa `git log -1 --format=%B`.
- No cambies `user.name` ni `user.email`, no uses `--author` ni `--no-verify`. No hagas push, no abras pull requests, no fusiones ramas, no reescribas commits salvo el ultimo y solo si no se ha publicado.
- `.claude/` y `.env*.local` no se versionan.

## Que no hacer

- No implementar trabajo de otro sprint ni de otro worktree.
- No hacer `update` de columnas de estado desde la app: usa la RPC. Unica excepcion: cancelar una oferta `pendiente` de la propia empresa (`update` permitido por la politica `offers_update_company`).
- No pagos reales, PWA ni chat hasta que el plan lo indique. La unica IA es la sugerencia de material en el navegador, sin APIs de pago.
- No dejar `pnpm lint` o `pnpm build` en rojo al terminar.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
