-- =====================================================================
-- 0007 - La organizacion confirma kg y material al aprobar una entrega
-- No depende de 0004 ni de 0006 y vale antes o despues de 0005.
--
-- El reciclador entrega el material en la organizacion. Lo que escribe al
-- registrar la entrega es una declaracion; quien pesa y clasifica es la
-- organizacion. Hasta aqui solo podia aprobar o rechazar lo declarado.
--
-- 1. collections guarda lo declarado (declared_weight_kg,
--    declared_material_type_id, declared_material_condition) y quien
--    reviso y cuando (reviewed_by, reviewed_at).
-- 2. weight_kg, material_type_id y material_condition pasan a ser los
--    valores confirmados: hasta la revision coinciden con lo declarado.
--    Puntos, avance de la oferta, lote, impacto y trazabilidad siguen
--    leyendo esas columnas, sin cambios.
-- 3. review_collection admite p_weight, p_material y p_condition opcionales
--    al aprobar. Sin ellos se aprueba lo declarado: el frontend actual sigue
--    funcionando igual.
-- =====================================================================

-- ---------- Columnas ----------
alter table public.collections
  add column declared_weight_kg         numeric(10,2) check (declared_weight_kg > 0),
  add column declared_material_type_id  int references public.material_types(id),
  add column declared_material_condition material_condition,
  add column reviewed_by                uuid references public.profiles(id) on delete set null,
  add column reviewed_at                timestamptz;

-- Entregas existentes: lo declarado es lo que hay (nadie lo corrigio).
update public.collections
   set declared_weight_kg = weight_kg,
       declared_material_type_id = material_type_id,
       declared_material_condition = material_condition;

alter table public.collections
  alter column declared_weight_kg set not null,
  alter column declared_material_type_id set not null,
  alter column declared_material_condition set not null;

-- Al registrar la entrega, lo declarado se copia de lo que envia el
-- reciclador. Trigger y no submit_collection, para no reescribirla.
create function public.collections_keep_declared() returns trigger
language plpgsql security definer set search_path = public as
$$
begin
  new.declared_weight_kg := new.weight_kg;
  new.declared_material_type_id := new.material_type_id;
  new.declared_material_condition := new.material_condition;
  return new;
end
$$;

create trigger collections_keep_declared
  before insert on public.collections
  for each row execute function public.collections_keep_declared();

-- ---------- RPC: revision con kg y material confirmados ----------
-- Con parametros nuevos (aunque tengan default) Postgres crearia una
-- sobrecarga ambigua para las llamadas de dos argumentos: se reemplaza.
drop function public.review_collection(uuid, boolean);

create function public.review_collection(
  p_collection uuid,
  p_approve    boolean,
  p_weight     numeric            default null,
  p_material   int                default null,
  p_condition  material_condition default null
) returns void
language plpgsql security definer set search_path = public as
$$
declare
  c     collections%rowtype;
  v_pts int;
begin
  if not can_manage_org() then
    raise exception 'Solo una organizacion puede revisar entregas';
  end if;
  if not p_approve and (p_weight is not null or p_material is not null or p_condition is not null) then
    raise exception 'El peso y el material solo se confirman al aprobar';
  end if;
  if p_weight is not null and p_weight <= 0 then
    raise exception 'El peso recibido debe ser mayor que cero';
  end if;
  if p_material is not null and not exists (select 1 from material_types where id = p_material) then
    raise exception 'Material no encontrado';
  end if;

  select * into c from collections
   where id = p_collection and org_id = my_org() and review = 'pendiente'
   for update;
  if not found then
    raise exception 'Entrega no encontrada o ya revisada';
  end if;

  update collections
     set review = case when p_approve then 'aprobada'::review_status else 'rechazada'::review_status end,
         weight_kg = coalesce(p_weight, weight_kg),
         material_type_id = coalesce(p_material, material_type_id),
         material_condition = coalesce(p_condition, material_condition),
         reviewed_by = auth.uid(),
         reviewed_at = now()
   where id = c.id
  returning * into c;

  if p_approve then
    select (c.weight_kg * points_per_kg)::int into v_pts
      from material_types where id = c.material_type_id;
    insert into rewards_ledger(profile_id, points, reason, collection_id)
    values (c.collector_id, coalesce(v_pts, 0), 'Entrega aprobada', c.id);
  end if;
end
$$;

-- ---------- Permisos ----------
-- Supabase da execute por defecto a anon en funciones nuevas.
revoke execute on function public.collections_keep_declared() from public, anon, authenticated;
revoke execute on function public.review_collection(uuid, boolean, numeric, int, material_condition)
  from public, anon;
grant execute on function public.review_collection(uuid, boolean, numeric, int, material_condition)
  to authenticated;
