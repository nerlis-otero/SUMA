-- =====================================================================
-- 0004 - Codigos de invitacion, reciclador individual sin gestion y
--        progreso del reciclador
-- Ejecutar despues de 0003_trazabilidad_privada.sql, en el mismo momento
-- en que se despliega el frontend que envia `invite_code` (ver
-- docs/CAMBIOS-FRONTEND.md). Antes de eso el registro de miembros falla.
--
-- 1. Cada organizacion (no individual) tiene un codigo de invitacion
--    secreto, corto y unico (RYG-XXXX-XXXX). El id de la organizacion ya
--    no sirve para unirse: cualquier autenticado puede leerlo.
-- 2. El reciclador individual ya no gestiona: no acepta ofertas, no asigna
--    rutas, no revisa entregas ni envia lotes. Reporta focos y puede unirse
--    a una organizacion con su codigo.
-- 3. Las ofertas que un individual dejo en proceso sin lote vuelven a
--    estar disponibles; sus entregas quedan rechazadas.
-- 4. Un foco ya asignado o recogido no se puede volver a asignar, y quien
--    lo reporto ya no puede cambiar su estado.
-- 5. my_progress(): cifras del reciclador para la pantalla "Mi progreso".
-- =====================================================================

-- ---------- Tabla de codigos ----------
create table public.organization_invites (
  org_id     uuid primary key references public.organizations(id) on delete cascade,
  code       text not null unique check (code ~ '^RYG-[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$'),
  created_at timestamptz not null default now()
);

alter table public.organization_invites enable row level security;

-- Solo la cuenta de la organizacion ve su codigo (los miembros no).
create policy organization_invites_read_own on public.organization_invites
  for select to authenticated
  using (org_id = public.my_org() and public.my_role() = 'organizacion');

-- Supabase da todos los privilegios por defecto a anon y authenticated en
-- tablas nuevas: se dejan solo lecturas autenticadas bajo RLS.
revoke all on public.organization_invites from public, anon, authenticated;
grant select on public.organization_invites to authenticated;

-- ---------- Generacion (interna) ----------
-- 8 caracteres de un alfabeto sin ambiguos (sin 0, 1, I, L, O): 31^8 ~ 8.5e11.
-- La aleatoriedad sale de gen_random_uuid() (generador criptografico de
-- Postgres). Se descartan los bytes >= 248 para no sesgar el modulo 31.
create function public.generate_invite_code() returns text
language plpgsql volatile set search_path = public as
$$
declare
  v_alphabet constant text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  v_chars    text := '';
  v_bytes    bytea;
  v_byte     int;
  i          int;
begin
  while length(v_chars) < 8 loop
    v_bytes := uuid_send(gen_random_uuid());
    -- bytes 0-5 y 10-15 de un UUID v4 son completamente aleatorios
    foreach i in array array[0, 1, 2, 3, 4, 5, 10, 11, 12, 13, 14, 15] loop
      exit when length(v_chars) = 8;
      v_byte := get_byte(v_bytes, i);
      if v_byte < 248 then
        v_chars := v_chars || substr(v_alphabet, (v_byte % 31) + 1, 1);
      end if;
    end loop;
  end loop;
  return 'RYG-' || substr(v_chars, 1, 4) || '-' || substr(v_chars, 5, 4);
end
$$;

-- Crea o reemplaza el codigo de una organizacion. Reintenta si choca.
create function public.issue_invite_code(p_org uuid) returns text
language plpgsql volatile security definer set search_path = public as
$$
declare v_code text;
begin
  for attempt in 1..10 loop
    v_code := generate_invite_code();
    begin
      insert into organization_invites(org_id, code, created_at)
      values (p_org, v_code, now())
      on conflict (org_id) do update set code = excluded.code, created_at = excluded.created_at;
      return v_code;
    exception when unique_violation then
      -- el codigo ya lo tiene otra organizacion: se genera otro
    end;
  end loop;
  raise exception 'No se pudo generar un codigo de invitacion';
end
$$;

-- Normaliza lo que escribe la persona (minusculas, espacios, guiones, con o
-- sin prefijo RYG) y devuelve la organizacion no individual del codigo.
create function public.org_for_invite(p_code text) returns uuid
language plpgsql stable security definer set search_path = public as
$$
declare v_clean text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
begin
  if length(v_clean) = 11 and left(v_clean, 3) = 'RYG' then
    v_clean := substr(v_clean, 4);
  end if;
  if length(v_clean) <> 8 then
    return null;
  end if;
  return (
    select i.org_id
      from organization_invites i
      join organizations o on o.id = i.org_id
     where i.code = 'RYG-' || substr(v_clean, 1, 4) || '-' || substr(v_clean, 5, 4)
       and not o.is_individual
  );
end
$$;

create function public.organizations_issue_invite() returns trigger
language plpgsql security definer set search_path = public as
$$
begin
  if not new.is_individual then
    perform issue_invite_code(new.id);
  end if;
  return new;
end
$$;

create trigger organizations_issue_invite
after insert on public.organizations
for each row execute function public.organizations_issue_invite();

-- Codigo para las organizaciones que ya existen.
select public.issue_invite_code(o.id)
  from public.organizations o
 where not o.is_individual
   and not exists (select 1 from public.organization_invites i where i.org_id = o.id);

-- ---------- RPC: codigo de la propia organizacion ----------
create function public.my_invite_code() returns text
language plpgsql volatile security definer set search_path = public as
$$
declare v_code text;
begin
  if my_role() is distinct from 'organizacion' or my_org() is null then
    raise exception 'Solo una organizacion tiene codigo de invitacion';
  end if;
  select code into v_code from organization_invites where org_id = my_org();
  if v_code is null then
    v_code := issue_invite_code(my_org());
  end if;
  return v_code;
end
$$;

-- Invalida el codigo anterior. Los miembros que ya se unieron siguen.
create function public.regenerate_invite_code() returns text
language plpgsql volatile security definer set search_path = public as
$$
begin
  if my_role() is distinct from 'organizacion' or my_org() is null then
    raise exception 'Solo una organizacion puede generar codigos de invitacion';
  end if;
  return issue_invite_code(my_org());
end
$$;

-- Para validar el codigo en el registro, antes de crear la cuenta.
create function public.invite_code_is_valid(p_code text) returns boolean
language sql stable security definer set search_path = public as
$$ select public.org_for_invite(p_code) is not null $$;

-- ---------- RPC: unirse a una organizacion con codigo ----------
-- Avistador -> reciclador miembro. Reciclador individual -> miembro.
create function public.join_organization(p_code text) returns uuid
language plpgsql volatile security definer set search_path = public as
$$
declare
  v_role          user_role;
  v_current_org   uuid;
  v_is_individual boolean;
  v_org           uuid;
begin
  select p.role, p.org_id, o.is_individual
    into v_role, v_current_org, v_is_individual
    from profiles p
    left join organizations o on o.id = p.org_id
   where p.id = auth.uid()
     for update of p;
  if not found then
    raise exception 'Debes iniciar sesion';
  end if;

  if v_role = 'reciclador' and v_current_org is not null and not coalesce(v_is_individual, false) then
    raise exception 'Ya perteneces a una organizacion';
  end if;
  if v_role not in ('avistador', 'reciclador') then
    raise exception 'Solo un avistador o un reciclador independiente puede unirse a una organizacion';
  end if;

  v_org := org_for_invite(p_code);
  if v_org is null then
    raise exception 'Codigo de invitacion no valido';
  end if;

  update profiles set role = 'reciclador', subrole = 'miembro', org_id = v_org where id = auth.uid();
  return v_org;
end
$$;

-- ---------- Alta de usuario ----------
-- Igual que en 0001, salvo el reciclador miembro: se une con
-- options.data.invite_code (ya no con org_id).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as
$$
declare
  v_role user_role := coalesce(new.raw_user_meta_data->>'role', 'avistador')::user_role;
  v_sub  text      := new.raw_user_meta_data->>'subrole';
  v_name text      := coalesce(new.raw_user_meta_data->>'full_name', '');
  v_comp text      := new.raw_user_meta_data->>'company_name';
  v_org  uuid;
begin
  if v_role = 'organizacion' then
    insert into organizations(name)
    values (coalesce(nullif(v_comp, ''), nullif(v_name, ''), 'Organizacion'))
    returning id into v_org;
  elsif v_role = 'reciclador' then
    if coalesce(v_sub, 'individual') = 'individual' then
      insert into organizations(name, is_individual)
      values (coalesce(nullif(v_name, ''), 'Reciclador'), true)
      returning id into v_org;
      v_sub := 'individual';
    else
      v_sub := 'miembro';
      if nullif(new.raw_user_meta_data->>'org_id', '') is not null then
        raise exception 'Usa el codigo de invitacion de la organizacion';
      end if;
      v_org := org_for_invite(new.raw_user_meta_data->>'invite_code');
      if v_org is null then
        raise exception 'Codigo de invitacion no valido';
      end if;
    end if;
  elsif v_role = 'avistador' then
    v_sub := coalesce(v_sub, 'persona');
  else
    v_sub := null;
  end if;

  insert into profiles(id, role, subrole, full_name, company_name, phone, org_id)
  values (new.id, v_role, v_sub, v_name, v_comp, new.raw_user_meta_data->>'phone', v_org);
  return new;
end
$$;

-- ---------- RPC: avistador -> reciclador individual ----------
-- Misma firma que en 0001. Para unirse a una organizacion se usa
-- join_organization(p_code).
create or replace function public.become_collector(p_org uuid default null) returns void
language plpgsql security definer set search_path = public as
$$
declare
  v_org  uuid;
  v_name text;
begin
  if p_org is not null then
    raise exception 'Usa el codigo de invitacion de la organizacion';
  end if;

  select full_name into v_name from profiles where id = auth.uid() and role = 'avistador' for update;
  if not found then
    raise exception 'Solo un avistador puede cambiar a reciclador';
  end if;

  insert into organizations(name, is_individual)
  values (coalesce(nullif(v_name, ''), 'Reciclador'), true)
  returning id into v_org;
  update profiles set role = 'reciclador', subrole = 'individual', org_id = v_org where id = auth.uid();
end
$$;

-- ---------- Solo la cuenta de organizacion gestiona ----------
-- Afecta a accept_offer, assign_route, review_collection y ship_batch.
create or replace function public.can_manage_org() returns boolean
language sql stable security definer set search_path = public as
$$
  select exists (
    select 1 from profiles p
     where p.id = auth.uid()
       and p.org_id is not null
       and p.role = 'organizacion'
  )
$$;

-- ---------- RPC: asignar ruta (foco solo si sigue reportado) ----------
create or replace function public.assign_route(
  p_offer uuid, p_collector uuid, p_spot uuid default null, p_notes text default null
) returns uuid
language plpgsql security definer set search_path = public as
$$
declare v_route uuid;
begin
  if not can_manage_org() then
    raise exception 'Solo una organizacion puede asignar rutas';
  end if;
  if not exists (select 1 from offers
                  where id = p_offer and accepted_by_org = my_org() and status = 'en_proceso') then
    raise exception 'La oferta no es de tu organizacion o no esta en proceso';
  end if;
  if not exists (select 1 from profiles
                  where id = p_collector and org_id = my_org() and role = 'reciclador') then
    raise exception 'El reciclador no pertenece a tu organizacion';
  end if;
  if p_spot is not null then
    perform 1 from spots where id = p_spot and status = 'reportado' for update;
    if not found then
      raise exception 'El foco ya fue asignado o recogido';
    end if;
  end if;

  insert into routes(offer_id, org_id, collector_id, spot_id, notes)
  values (p_offer, my_org(), p_collector, p_spot, p_notes)
  returning id into v_route;

  if p_spot is not null then
    update spots set status = 'asignado' where id = p_spot;
  end if;
  return v_route;
end
$$;

-- ---------- RPC: progreso del reciclador ----------
create function public.my_progress() returns jsonb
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
      'last_delivery_at',     (select max(created_at) from collections where collector_id = v_me)
    )
  );
end
$$;

-- ---------- Ofertas trabadas en organizaciones individuales ----------
-- Un individual ya no puede asignar, revisar ni enviar: sus ofertas en
-- proceso sin lote vuelven a pendiente para que otra organizacion las tome.
-- Sus entregas en esas ofertas se marcan rechazadas (offer_progress y
-- ship_batch suman las aprobadas de la oferta sin mirar la organizacion) y
-- sus rutas abiertas se borran. Las ofertas con lote enviado terminan solas:
-- confirm_receipt solo depende de la empresa.
do $$
declare
  v_released int;
  v_rejected int;
begin
  lock table offers, routes, collections, shipments, spots in exclusive mode;

  create temporary table stuck_offers on commit drop as
  select o.id, o.accepted_by_org as org_id
    from offers o
    join organizations org on org.id = o.accepted_by_org
   where o.status = 'en_proceso'
     and org.is_individual
     and not exists (select 1 from shipments sh where sh.offer_id = o.id);

  update collections c set review = 'rechazada'
    from stuck_offers s
   where c.offer_id = s.id and c.org_id = s.org_id and c.review <> 'rechazada';
  get diagnostics v_rejected = row_count;

  create temporary table freed_spots on commit drop as
  select distinct r.spot_id as id
    from routes r join stuck_offers s on s.id = r.offer_id
   where r.status = 'asignada' and r.spot_id is not null;

  delete from routes r using stuck_offers s
   where r.offer_id = s.id and r.status = 'asignada';

  update spots sp set status = 'reportado'
    from freed_spots f
   where sp.id = f.id
     and sp.status = 'asignado'
     and not exists (select 1 from routes r where r.spot_id = sp.id and r.status = 'asignada');

  update offers o set status = 'pendiente', accepted_by_org = null
    from stuck_offers s where o.id = s.id;
  get diagnostics v_released = row_count;

  raise notice 'Ofertas de individuales liberadas: %. Entregas marcadas rechazadas: %',
    v_released, v_rejected;
end
$$;

-- ---------- Estado del foco solo por RPC ----------
-- spots_update_own deja editar el foco propio; sin limitar columnas, quien lo
-- reporto podria volverlo a 'reportado' y conseguir una segunda ruta.
revoke update on public.spots from public, anon, authenticated;
grant update (title, description, lat, lng, photo_url, material_type_id, est_kg)
  on public.spots to authenticated;

-- ---------- Permisos ----------
-- Supabase da execute por defecto a anon y authenticated en funciones
-- nuevas: se revoca todo y se concede solo lo publico.
revoke execute on function public.generate_invite_code()        from public, anon, authenticated;
revoke execute on function public.issue_invite_code(uuid)       from public, anon, authenticated;
revoke execute on function public.org_for_invite(text)          from public, anon, authenticated;
revoke execute on function public.organizations_issue_invite()  from public, anon, authenticated;
revoke execute on function public.my_invite_code()              from public, anon, authenticated;
revoke execute on function public.regenerate_invite_code()      from public, anon, authenticated;
revoke execute on function public.invite_code_is_valid(text)    from public, anon, authenticated;
revoke execute on function public.join_organization(text)       from public, anon, authenticated;
revoke execute on function public.my_progress()                 from public, anon, authenticated;

grant execute on function public.my_invite_code()           to authenticated;
grant execute on function public.regenerate_invite_code()   to authenticated;
grant execute on function public.join_organization(text)    to authenticated;
grant execute on function public.my_progress()              to authenticated;
grant execute on function public.invite_code_is_valid(text) to anon, authenticated;
