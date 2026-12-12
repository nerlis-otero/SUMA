-- 0005: el lote cierra la oferta para la organizacion.
--
-- Antes, ship_batch dejaba la oferta en 'en_proceso' hasta confirm_receipt y
-- mientras tanto se podian asignar rutas, registrar entregas y aprobarlas sin
-- que entraran al lote (Observaciones del esquema, punto 12). Desde aqui:
--
-- * ship_batch exige que no queden entregas 'pendiente' en la oferta, borra
--   las rutas 'asignada' que no se entregaron y devuelve sus focos a
--   'reportado' (mismo criterio que 0004 con las ofertas liberadas).
-- * Con lote enviado, la base rechaza nuevas rutas, nuevas entregas y
--   revisiones de entregas de esa oferta, con 'Esta oferta ya tiene un lote
--   enviado'.
--
-- Las reglas van en triggers y no dentro de assign_route, submit_collection y
-- review_collection: 0004 reescribe assign_route y asi esta migracion vale
-- aplicada antes o despues de 0004. No cambia la firma de ninguna RPC.
--
-- Concurrencia: ship_batch toma la oferta con 'for update'; los triggers la
-- toman con 'for share'. Una entrega o una revision en curso y el envio del
-- lote se ordenan, y la consulta siguiente ya ve lo que confirmo el otro.

-- ---------- Guardas: nada nuevo en una oferta con lote ----------
create function public.offer_without_shipment(p_offer uuid) returns void
language plpgsql security definer set search_path = public as
$$
begin
  perform 1 from offers where id = p_offer for share;
  if exists (select 1 from shipments where offer_id = p_offer) then
    raise exception 'Esta oferta ya tiene un lote enviado';
  end if;
end
$$;

create function public.routes_block_after_shipment() returns trigger
language plpgsql security definer set search_path = public as
$$
begin
  perform offer_without_shipment(new.offer_id);
  return new;
end
$$;

create trigger routes_block_after_shipment
  before insert on routes
  for each row execute function public.routes_block_after_shipment();

create function public.collections_block_after_shipment() returns trigger
language plpgsql security definer set search_path = public as
$$
begin
  if tg_op = 'INSERT' or new.review is distinct from old.review then
    perform offer_without_shipment(new.offer_id);
  end if;
  return new;
end
$$;

create trigger collections_block_after_shipment
  before insert or update of review on collections
  for each row execute function public.collections_block_after_shipment();

-- ---------- RPC: enviar el lote cierra la oferta ----------
create or replace function public.ship_batch(p_offer uuid) returns uuid
language plpgsql security definer set search_path = public as
$$
declare
  o         offers%rowtype;
  v_total   numeric;
  v_pending int;
  v_ship    uuid;
  v_code    text;
begin
  if not can_manage_org() then
    raise exception 'Solo una organizacion puede enviar lotes';
  end if;

  select * into o from offers
   where id = p_offer and accepted_by_org = my_org() and status = 'en_proceso'
   for update;
  if not found then
    raise exception 'Oferta no encontrada o no esta en proceso';
  end if;
  if exists (select 1 from shipments where offer_id = p_offer) then
    raise exception 'Esta oferta ya tiene un lote enviado';
  end if;

  select coalesce(sum(weight_kg), 0) into v_total
    from collections where offer_id = p_offer and review = 'aprobada';
  if v_total < o.quantity_kg then
    raise exception 'Faltan % kg aprobados para completar la oferta', o.quantity_kg - v_total;
  end if;

  select count(*) into v_pending
    from collections where offer_id = p_offer and review = 'pendiente';
  if v_pending > 0 then
    raise exception 'Revisa las % entregas pendientes antes de enviar el lote', v_pending;
  end if;

  v_code := 'LOTE-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));

  insert into shipments(offer_id, org_id, code, total_kg)
  values (p_offer, o.accepted_by_org, v_code, v_total)
  returning id into v_ship;

  insert into shipment_items(shipment_id, collection_id)
  select v_ship, id from collections where offer_id = p_offer and review = 'aprobada';

  -- Rutas sin entregar: ya no pueden entregar, se borran y su foco se libera.
  -- Una ruta 'asignada' no tiene entregas (submit_collection la completa).
  with closed as (
    delete from routes
     where offer_id = p_offer and status = 'asignada'
    returning spot_id
  )
  update spots sp set status = 'reportado'
    from closed c
   where sp.id = c.spot_id
     and sp.status = 'asignado'
     and not exists (select 1 from routes r
                      where r.spot_id = sp.id and r.status = 'asignada'
                        and r.offer_id <> p_offer);

  return v_ship;
end
$$;

-- ---------- Permisos ----------
-- Supabase da execute por defecto a anon y authenticated en funciones nuevas.
-- Estas solo se usan desde triggers; ship_batch conserva su grant de 0001.
revoke execute on function public.offer_without_shipment(uuid)       from public, anon, authenticated;
revoke execute on function public.routes_block_after_shipment()      from public, anon, authenticated;
revoke execute on function public.collections_block_after_shipment() from public, anon, authenticated;
