-- =====================================================================
-- 0011 - El ranking deja de ser legible sin sesion
-- No depende de 0004-0010: vale sobre cualquier base con 0001.
--
-- Supabase da select a anon sobre los objetos nuevos de public. Las tablas
-- quedan protegidas por RLS (politicas "to authenticated"), pero la vista
-- leaderboard se ejecuta con permisos del dueno y salta la RLS: con la anon
-- key, que es publica, cualquiera leia nombre completo, puntos y kg de
-- todos los recicladores (comprobado en produccion el 2026-12-11). La
-- trazabilidad publica, en cambio, solo muestra el primer nombre.
--
-- La unica pagina que la usa es /impacto, que exige sesion: no cambia nada
-- en la app. impact_stats sigue legible sin sesion (solo agregados).
-- =====================================================================

revoke all on public.leaderboard from public, anon;
grant select on public.leaderboard to authenticated;
