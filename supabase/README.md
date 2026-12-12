# Base de datos (Supabase)

| Archivo | Contenido |
|---|---|
| `migrations/0001_schema.sql` | Tipos, tablas, funciones RPC, vistas, RLS, permisos, bucket `evidence` y publicacion Realtime. |
| `migrations/0002_trazabilidad_publica.sql` | `get_batch_trace(p_code)`: trazabilidad del lote por QR sin sesion. |
| `migrations/0003_trazabilidad_privada.sql` | Oculta el nombre del reciclador individual en el QR publico. |
| `migrations/0004_invitaciones_y_roles.sql` | Codigos de invitacion, reciclador individual sin gestion, foco solo asignable si esta `reportado`, `my_progress()`. |
| `migrations/0006_invitaciones_un_uso.sql` | Invitaciones de un solo uso que caducan a los 15 minutos (`create_invite`, `revoke_invite`); quita el codigo fijo de 0004. |
| `migrations/0007_pesaje_organizacion.sql` | La organizacion confirma kg, material y estado al aprobar; se guarda lo declarado por el reciclador. Vale con el frontend actual. |
| `migrations/0008_revisor_sin_ambiguedad.sql` | `reviewed_by` referencia `auth.users`: con la FK a `profiles` de 0007, PostgREST no resolvia `collector:profiles(...)` (PGRST201) y fallaban las paginas de entregas. Requiere 0007. |
| `migrations/0010_material_declarado_sin_fk.sql` | Quita la FK de `declared_material_type_id`: con la de `material_type_id`, PostgREST no resolvia `material:material_types(...)` (PGRST201). Requiere 0007. |
| `migrations/0011_ranking_sin_anon.sql` | Quita el `select` de `anon` sobre la vista `leaderboard` (nombres completos sin sesion). No depende de otras. |
| `migrations/0012_mi_telefono.sql` | `my_phone()`: el dueño lee su teléfono. No cambia nada para el frontend anterior. |
| `migrations/0013_telefono_privado.sql` | El `select` sobre `profiles` pasa a ser por columna, sin `phone`. Requiere 0012 y el frontend que ya no pide `profiles.*`. |
| `migrations/0014_bucket_evidencia.sql` | Bucket `evidence`: maximo 4 MB, solo fotos (sin SVG) y solo suben avistador y reciclador. No depende de otras. |
| `migrations/0015_catalogo_plasticos.sql` | Catalogo por resina: columna calculada `resin_code` y 11 materiales nuevos (PEAD, PVC, PEBD, PP, PS y rigido mixto) con precios Plas-TIC de mayo 2025. No depende de otras; vale antes o despues de `seed.sql`. |
| `migrations/0009_valor_generado.sql` | `my_progress()` suma el valor generado en COP (kg aprobados × precio por kg de la oferta). Requiere 0004. |
| `migrations/0005_cierre_con_lote.sql` | El lote cierra la oferta: sin rutas, entregas ni revisiones despues del envio; `ship_batch` exige revisar las pendientes. |
| `seed.sql` | Catalogo inicial de `material_types` (precios de referencia ACOPLASTICOS, mayo 2025). |

Estos archivos son la fuente de verdad del modelo. No se editan a mano: un cambio va en una migracion nueva (`0002_...sql`).

## Primera ejecucion (proyecto Supabase en la nube)

1. Crea un proyecto en [supabase.com](https://supabase.com) y abre **SQL Editor**.
2. Pega y ejecuta `migrations/0001_schema.sql` completo, **una sola vez**.
3. Pega y ejecuta `migrations/0002_trazabilidad_publica.sql` (funcion `get_batch_trace` para ver el lote por QR sin iniciar sesion).
   Despues `migrations/0003_trazabilidad_privada.sql` (oculta el nombre del reciclador individual en el QR publico).
   Despues `migrations/0004_invitaciones_y_roles.sql` (codigos de invitacion y roles). Ejecutala junto con el despliegue del frontend que envia `invite_code` en el registro (ver `docs/CAMBIOS-FRONTEND.md`): antes de eso el registro de miembros falla. Al terminar muestra un aviso con las ofertas de recicladores individuales que volvieron a `pendiente`.
   `migrations/0006_invitaciones_un_uso.sql` va inmediatamente despues de 0004 (la necesita) y en el mismo despliegue del frontend.
   `migrations/0007_pesaje_organizacion.sql` no depende de 0004 ni de 0006; con el frontend actual se aprueba lo declarado, como antes.
   `migrations/0008_revisor_sin_ambiguedad.sql` y `migrations/0010_material_declarado_sin_fk.sql` van **siempre** junto con 0007 (en el mismo momento): sin ellas las consultas que embeben `profiles` o `material_types` desde `collections` fallan.
   `migrations/0011_ranking_sin_anon.sql` no depende de ninguna otra; solo cambia permisos de la vista `leaderboard`.
   `migrations/0012_mi_telefono.sql` se puede ejecutar en cualquier momento. `migrations/0013_telefono_privado.sql` va despues de 0012 y **despues** de desplegar el frontend que lee el perfil con columnas explicitas (`docs/CAMBIOS-FRONTEND.md`, apartado 8d): con el frontend anterior no carga ninguna pagina con sesion.
   `migrations/0014_bucket_evidencia.sql` no depende de ninguna otra; solo cambia el bucket `evidence` y su politica de subida.
   `migrations/0015_catalogo_plasticos.sql` no depende de ninguna otra y vale con el frontend anterior; se puede volver a ejecutar sin duplicar filas.
   `migrations/0009_valor_generado.sql` va despues de 0004 (redefine `my_progress()`); si 0004 no esta, se detiene con un error y no cambia nada.
   `migrations/0005_cierre_con_lote.sql` no cambia firmas de RPC y vale antes o despues de 0004: se puede ejecutar con el frontend actual.
4. Pega y ejecuta `seed.sql`.
5. En **Project Settings > API** copia la URL y la `anon key` a `.env.local` (ver `.env.example` en la raiz).
6. En **Authentication > Providers > Email** desactiva "Confirm email" durante el hackathon para registrar usuarios de prueba sin correo.

## Reiniciar en desarrollo

El esquema no es idempotente: `create type`, `create table`, `create function` y `create policy` fallan si ya existen (el bucket no, usa `on conflict do nothing`). Para empezar de cero, en el SQL Editor:

```sql
drop schema public cascade;
create schema public;
grant usage on schema public to anon, authenticated, service_role;
```

Despues vuelve a ejecutar `0001_schema.sql` y `seed.sql`. Si las politicas de `storage.objects` (`evidence_read`, `evidence_upload`) ya existen, borralas antes:

```sql
drop policy if exists evidence_read on storage.objects;
drop policy if exists evidence_upload on storage.objects;
```

Tambien hay que borrar los usuarios de **Authentication > Users**, porque sus perfiles se crearon con el trigger `on_auth_user_created`.

## Con la CLI de Supabase (opcional)

```bash
pnpm dlx supabase login
pnpm dlx supabase link --project-ref <project-ref>
pnpm dlx supabase db push          # aplica migrations/
psql "$DATABASE_URL" -f supabase/seed.sql
```

## Probar las migraciones sin Supabase

`pnpm sql:test` aplica `migrations/` y `seed.sql` sobre PGlite (Postgres en memoria, sin red) con una imitacion minima de Supabase (`auth.users`, `auth.uid()`, roles `anon` y `authenticated`) y recorre el flujo, la RLS y los permisos de cada rol. Ejecutalo antes de pegar una migracion en el SQL Editor. Con `SQL_OMITIR=0004` (prefijos separados por coma) prueba la base sin esas migraciones. Con `SQL_ORDEN=0001,0002,0003,0005,0007,0008,0004,0006,0009` aplica primero esas, en ese orden (y despues las demas por nombre): sirve para probar el orden real en que se aplicaron en produccion. No prueba Storage, Realtime ni concurrencia (PGlite usa una sola conexion).

## Generar los tipos de TypeScript

Despues de aplicar el esquema, regenera `src/types/database.ts`:

```bash
pnpm dlx supabase gen types typescript --project-id <project-ref> --schema public > src/types/database.ts
```

Repite este paso cada vez que cambie el esquema.
