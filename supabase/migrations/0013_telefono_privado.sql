-- =====================================================================
-- 0013 - El telefono solo lo ve su dueno
-- Requiere 0012. Ejecutala DESPUES de desplegar el frontend que ya no pide
-- profiles.* (docs/CAMBIOS-FRONTEND.md, apartado 8d): con el frontend
-- anterior, select("*") sobre profiles falla y no carga ninguna pagina con
-- sesion.
--
-- profiles_read deja leer todos los perfiles a cualquier autenticado (los
-- nombres se muestran en ofertas, rutas y entregas), y con ellos el
-- telefono. Como el registro es abierto, cualquiera podia sacar los
-- telefonos de todos los recicladores y empresas.
--
-- La RLS filtra filas, no columnas: el permiso de select pasa a ser por
-- columna, sin phone. El dueno lee su telefono con my_phone() (0012) y lo
-- sigue editando con update (ese permiso no cambia). handle_new_user es
-- security definer y lo sigue guardando al registrarse.
--
-- Una columna nueva en profiles no queda legible sola: hay que sumarla al
-- grant de abajo en su migracion.
-- =====================================================================

revoke select on public.profiles from public, anon, authenticated;
grant select (id, role, subrole, full_name, company_name, org_id, created_at)
  on public.profiles to authenticated;

notify pgrst, 'reload schema';
