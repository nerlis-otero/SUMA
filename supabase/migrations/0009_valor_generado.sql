-- =====================================================================
-- 0009 - Valor generado por el reciclador en my_progress()
-- Requiere 0004 (crea my_progress). Va despues de 0004 y 0006.
--
-- "Mi progreso" solo mostraba kg y conteos, aunque la portada promete
-- recompensas. my_progress() suma ahora el valor en COP de lo que aporto
-- el reciclador, con el precio por kg de cada oferta:
--
--   value_generated_cop            weight_kg x price_per_kg de sus entregas
--                                  aprobadas (weight_kg es lo confirmado
--                                  por la organizacion desde 0007).
--   value_in_received_batches_cop  lo mismo, solo de las entregas que van
--                                  en lotes que la empresa ya recibio.
--
-- Es valor generado, no un pago: la plataforma no define cuanto de ese
-- valor se queda la organizacion ni mueve dinero (ver docs/FLOW.md).
-- Las demas claves no cambian; la firma tampoco.
-- =====================================================================

do $$
begin
  if to_regprocedure('public.my_progress()') is null then
    raise exception 'Aplica 0004_invitaciones_y_roles.sql antes de 0009_valor_generado.sql';
  end if;
end
$$;

create or replace function public.my_progress() returns jsonb
language plpgsql stable security definer set search_path = public as
$$
declare v_me uuid := auth.uid();
begin
  if v_me is null then
    raise exception 'Debes iniciar sesion';
  end if;
  return (
    select jsonb_build_object(
      'routes_assigned',      (select count(*) from routes where collector_id = v_me),
      'routes_open',          (select count(*) from routes where collector_id = v_me and status = 'asignada'),
      'routes_completed',     (select count(*) from routes where collector_id = v_me and status = 'completada'),
      'collections_pending',  (select count(*) from collections where collector_id = v_me and review = 'pendiente'),
      'collections_approved', (select count(*) from collections where collector_id = v_me and review = 'aprobada'),
      'collections_rejected', (select count(*) from collections where collector_id = v_me and review = 'rechazada'),
      'kg_delivered',         (select coalesce(sum(weight_kg), 0) from collections where collector_id = v_me),
      'kg_approved',          (select coalesce(sum(weight_kg), 0) from collections
                                where collector_id = v_me and review = 'aprobada'),
      'value_generated_cop',  (select coalesce(sum(c.weight_kg * o.price_per_kg), 0)
                                 from collections c join offers o on o.id = c.offer_id
                                where c.collector_id = v_me and c.review = 'aprobada'),
      'spots_reported',       (select count(*) from spots where reporter_id = v_me),
      'spots_collected',      (select count(distinct spot_id) from collections
                                where collector_id = v_me and spot_id is not null),
      'offers_contributed',   (select count(distinct offer_id) from collections
                                where collector_id = v_me and review = 'aprobada'),
      'batches_shipped',      (select count(distinct si.shipment_id)
                                 from shipment_items si join collections c on c.id = si.collection_id
                                where c.collector_id = v_me),
      'batches_received',     (select count(distinct si.shipment_id)
                                 from shipment_items si
                                 join collections c on c.id = si.collection_id
                                 join shipments sh on sh.id = si.shipment_id
                                where c.collector_id = v_me and sh.status = 'recibido'),
      'kg_in_received_batches', (select coalesce(sum(c.weight_kg), 0)
                                 from shipment_items si
                                 join collections c on c.id = si.collection_id
                                 join shipments sh on sh.id = si.shipment_id
                                where c.collector_id = v_me and sh.status = 'recibido'),
      'value_in_received_batches_cop', (select coalesce(sum(c.weight_kg * o.price_per_kg), 0)
                                 from shipment_items si
                                 join collections c on c.id = si.collection_id
                                 join shipments sh on sh.id = si.shipment_id
                                 join offers o on o.id = c.offer_id
                                where c.collector_id = v_me and sh.status = 'recibido'),
      'last_delivery_at',     (select max(created_at) from collections where collector_id = v_me)
    )
  );
end
$$;

-- create or replace conserva los permisos de 0004; se repiten por si acaso.
revoke execute on function public.my_progress() from public, anon;
grant execute on function public.my_progress() to authenticated;
