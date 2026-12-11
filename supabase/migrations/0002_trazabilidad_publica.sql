-- =====================================================================
-- 0002 - Trazabilidad publica del lote (QR)
-- El QR del lote abre /lote/<code> y debe verse SIN iniciar sesion.
-- La RLS de shipments solo deja leer a la organizacion y a la empresa,
-- asi que se expone una funcion security definer que devuelve solo
-- datos aptos para publico: nada de telefonos ni ids de usuarios;
-- del reciclador solo el primer nombre.
-- Ejecutar despues de 0001_schema.sql.
-- =====================================================================

create or replace function public.get_batch_trace(p_code text) returns jsonb
language sql stable security definer set search_path = public as
$$
  select jsonb_build_object(
    'code',              sh.code,
    'status',            sh.status,
    'total_kg',          sh.total_kg,
    'received_kg',       sh.received_kg,
    'shipped_at',        sh.shipped_at,
    'received_at',       sh.received_at,
    'organization',      org.name,
    'company',           coalesce(nullif(cp.company_name, ''), nullif(cp.full_name, ''), 'Empresa'),
    'offer_quantity_kg', ofr.quantity_kg,
    'material', jsonb_build_object(
      'category',     mt.category,
      'presentation', mt.presentation,
      'condition',    ofr.material_condition
    ),
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'weight_kg',  c.weight_kg,
        'category',   cmt.category,
        'presentation', cmt.presentation,
        'condition',  c.material_condition,
        'origin',     c.origin,
        'photo_url',  c.photo_url,
        'collector',  nullif(split_part(p.full_name, ' ', 1), ''),
        'created_at', c.created_at,
        'lat',        s.lat,
        'lng',        s.lng
      ) order by c.created_at)
      from shipment_items si
      join collections c      on c.id = si.collection_id
      join material_types cmt on cmt.id = c.material_type_id
      join profiles p         on p.id = c.collector_id
      left join spots s       on s.id = c.spot_id
      where si.shipment_id = sh.id
    ), '[]'::jsonb)
  )
  from shipments sh
  join offers ofr         on ofr.id = sh.offer_id
  join organizations org  on org.id = sh.org_id
  join profiles cp        on cp.id = ofr.company_id
  join material_types mt  on mt.id = ofr.material_type_id
  where sh.code = p_code
$$;

revoke all on function public.get_batch_trace(text) from public;
grant execute on function public.get_batch_trace(text) to anon, authenticated;
