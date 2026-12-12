-- =====================================================================
-- 0008 - reviewed_by deja de apuntar a profiles (arregla 0007)
-- Requiere 0007. No depende de 0004 ni de 0006: ejecutala ya.
--
-- 0007 agrego collections.reviewed_by -> profiles(id). Con eso hay dos
-- relaciones entre collections y profiles (collector_id y reviewed_by) y
-- PostgREST ya no resuelve el embed "collector:profiles(...)" que usa la
-- app: responde PGRST201 "more than one relationship was found" y fallan
-- /reciclador/rutas, /organizacion/entregas y todo lo que lista entregas.
--
-- reviewed_by pasa a referenciar auth.users(id), el mismo id que
-- profiles.id. PostgREST no expone el esquema auth, asi que vuelve a haber
-- una sola relacion con profiles y la app funciona sin cambios ni redeploy.
-- Se conserva la integridad y el "on delete set null".
-- =====================================================================

alter table public.collections drop constraint collections_reviewed_by_fkey;

alter table public.collections
  add constraint collections_reviewed_by_fkey
  foreign key (reviewed_by) references auth.users(id) on delete set null;

-- Que PostgREST recargue el esquema sin esperar.
notify pgrst, 'reload schema';
