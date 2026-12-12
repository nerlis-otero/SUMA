-- =====================================================================
-- 0012 - my_phone(): el dueno lee su telefono por RPC
-- No depende de 0004-0011 y no cambia nada para el frontend desplegado:
-- ejecutala ya. Es el primer paso para ocultar el telefono (0013).
--
-- Orden:
--   1. 0012 (esta): crea my_phone().
--   2. Desplegar el frontend que lee el perfil con columnas explicitas y el
--      telefono con my_phone() (docs/CAMBIOS-FRONTEND.md, apartado 8d).
--   3. 0013: quita el permiso de leer profiles.phone a los demas.
-- =====================================================================

create function public.my_phone() returns text
language sql stable security definer set search_path = public as
$$
  select phone from profiles where id = auth.uid()
$$;

revoke execute on function public.my_phone() from public, anon;
grant execute on function public.my_phone() to authenticated;

notify pgrst, 'reload schema';
