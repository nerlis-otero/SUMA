-- =====================================================================
-- Reciclo y gano - esquema MVP (Supabase / Postgres 15+)
-- Ejecutar UNA vez en el SQL Editor de Supabase.
-- Para reiniciar en desarrollo:
--   drop schema public cascade; create schema public;
--   grant usage on schema public to anon, authenticated, service_role;
--   y volver a correr este archivo y seed.sql
--
-- Flujo:
--   empresa publica oferta -> organizacion la acepta -> asigna rutas a sus
--   recicladores -> reciclador diligencia formulario de entrega -> la
--   organizacion aprueba (suma puntos) -> con la oferta completa envia el
--   lote (QR) -> empresa confirma recepcion -> oferta completada.
--
-- Reciclador individual = organizacion de un solo miembro (is_individual),
-- asi existe un unico flujo para ambos casos.
-- Las transiciones de estado se hacen por funciones (RPC), no por UPDATE.
-- =====================================================================

-- ---------- Tipos ----------
create type user_role          as enum ('empresa','organizacion','reciclador','avistador');
create type offer_status       as enum ('pendiente','en_proceso','completada','cancelada');
create type material_condition as enum ('limpio','sucio','compactado','suelto');
create type route_status       as enum ('asignada','completada');
create type review_status      as enum ('pendiente','aprobada','rechazada');
create type shipment_status    as enum ('enviado','recibido');
create type spot_status        as enum ('reportado','asignado','recogido');

-- ---------- Tablas ----------
create table organizations (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  is_individual boolean not null default false,
  created_at    timestamptz not null default now()
);

create table profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  role         user_role not null,
  -- avistador: persona | comercio ; reciclador: individual | miembro
  subrole      text check (subrole in ('persona','comercio','individual','miembro')),
  full_name    text not null default '',
  company_name text,
  phone        text,
  org_id       uuid references organizations(id),
  created_at   timestamptz not null default now()
);

create table material_types (
  id               serial primary key,
  category         text not null,
  presentation     text not null,
  ref_price_cop_kg integer not null,   -- promedio nacional ACOPLASTICOS (mayo 2025)
  ref_min_cop_kg   integer,
  ref_max_cop_kg   integer,
  points_per_kg    integer not null default 10,
  unique (category, presentation)
);

create table spots (   -- focos reportados por avistadores / comercios
  id               uuid primary key default gen_random_uuid(),
  reporter_id      uuid not null references profiles(id),
  title            text not null default '',
  description      text,
  lat              double precision not null,
  lng              double precision not null,
  photo_url        text,
  material_type_id int references material_types(id),
  est_kg           numeric(10,2),
  status           spot_status not null default 'reportado',
  created_at       timestamptz not null default now()
);

create table offers (   -- "bounty" publicado por la empresa
  id                  uuid primary key default gen_random_uuid(),
  company_id          uuid not null references profiles(id),
  material_type_id    int  not null references material_types(id),
  material_condition  material_condition not null,
  quantity_kg         numeric(10,2) not null check (quantity_kg > 0),
  price_per_kg        integer not null check (price_per_kg > 0),
  total_value         numeric(14,2) generated always as (quantity_kg * price_per_kg) stored,
  delivery_conditions text,
  expires_at          timestamptz,            -- tiempo de espera
  status              offer_status not null default 'pendiente',
  accepted_by_org     uuid references organizations(id),
  created_at          timestamptz not null default now()
);

create table routes (   -- la organizacion asigna rutas a sus recicladores
  id           uuid primary key default gen_random_uuid(),
  offer_id     uuid not null references offers(id) on delete cascade,
  org_id       uuid not null references organizations(id),
  collector_id uuid not null references profiles(id),
  spot_id      uuid references spots(id),
  notes        text,
  status       route_status not null default 'asignada',
  created_at   timestamptz not null default now()
);

create table collections (   -- formulario de entrega del reciclador a su organizacion
  id                 uuid primary key default gen_random_uuid(),
  route_id           uuid references routes(id),
  offer_id           uuid not null references offers(id),
  org_id             uuid not null references organizations(id),
  collector_id       uuid not null references profiles(id),
  material_type_id   int  not null references material_types(id),
  material_condition material_condition not null,
  weight_kg          numeric(10,2) not null check (weight_kg > 0),
  origin             text,
  spot_id            uuid references spots(id),
  photo_url          text,
  review             review_status not null default 'pendiente',
  created_at         timestamptz not null default now()
);

create table shipments (   -- lote enviado a la empresa (trazabilidad)
  id          uuid primary key default gen_random_uuid(),
  offer_id    uuid not null unique references offers(id),
  org_id      uuid not null references organizations(id),
  code        text not null unique,            -- se muestra como QR
  total_kg    numeric(10,2) not null,
  received_kg numeric(10,2),
  status      shipment_status not null default 'enviado',
  shipped_at  timestamptz not null default now(),
  received_at timestamptz
);

create table shipment_items (
  shipment_id   uuid not null references shipments(id) on delete cascade,
  collection_id uuid not null unique references collections(id),
  primary key (shipment_id, collection_id)
);

create table rewards_ledger (
  id            uuid primary key default gen_random_uuid(),
  profile_id    uuid not null references profiles(id),
  points        integer not null,
  reason        text not null,
  collection_id uuid references collections(id),
  created_at    timestamptz not null default now()
);

create index on offers(status);
create index on routes(collector_id);
create index on routes(org_id);
create index on collections(offer_id);
create index on collections(org_id);
create index on spots(status);

-- ---------- Funciones auxiliares ----------
create function public.my_role() returns user_role
language sql stable security definer set search_path = public as
$$ select role from profiles where id = auth.uid() $$;

create function public.my_org() returns uuid
language sql stable security definer set search_path = public as
$$ select org_id from profiles where id = auth.uid() $$;

-- true si el usuario administra una organizacion (o es reciclador individual)
create function public.can_manage_org() returns boolean
language sql stable security definer set search_path = public as
$$
  select exists (
    select 1
    from profiles p
    left join organizations o on o.id = p.org_id
    where p.id = auth.uid()
      and p.org_id is not null
      and (p.role = 'organizacion' or o.is_individual)
  )
$$;

-- ---------- Alta de usuario: crea el perfil desde user_metadata ----------
-- En el signUp enviar options.data = { role, subrole, full_name, company_name, phone, org_id }
create function public.handle_new_user() returns trigger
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
      v_org := nullif(new.raw_user_meta_data->>'org_id', '')::uuid;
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

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------- RPC: avistador -> reciclador ----------
create function public.become_collector(p_org uuid default null) returns void
language plpgsql security definer set search_path = public as
$$
declare
  v_org  uuid := p_org;
  v_name text;
begin
  select full_name into v_name from profiles where id = auth.uid() and role = 'avistador';
  if not found then
    raise exception 'Solo un avistador puede cambiar a reciclador';
  end if;

  if v_org is null then
    insert into organizations(name, is_individual)
    values (coalesce(nullif(v_name, ''), 'Reciclador'), true)
    returning id into v_org;
    update profiles set role = 'reciclador', subrole = 'individual', org_id = v_org where id = auth.uid();
  else
    update profiles set role = 'reciclador', subrole = 'miembro', org_id = v_org where id = auth.uid();
  end if;
end
$$;

-- ---------- RPC: organizacion acepta una oferta ----------
create function public.accept_offer(p_offer uuid) returns void
language plpgsql security definer set search_path = public as
$$
begin
  if not can_manage_org() then
    raise exception 'Solo una organizacion puede aceptar ofertas';
  end if;

  update offers
     set status = 'en_proceso', accepted_by_org = my_org()
   where id = p_offer
     and status = 'pendiente'
     and (expires_at is null or expires_at > now());

  if not found then
    raise exception 'La oferta no esta disponible';
  end if;
end
$$;

-- ---------- RPC: organizacion asigna ruta a un reciclador ----------
create function public.assign_route(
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

  insert into routes(offer_id, org_id, collector_id, spot_id, notes)
  values (p_offer, my_org(), p_collector, p_spot, p_notes)
  returning id into v_route;

  if p_spot is not null then
    update spots set status = 'asignado' where id = p_spot and status = 'reportado';
  end if;
  return v_route;
end
$$;

-- ---------- RPC: reciclador diligencia el formulario de entrega ----------
create function public.submit_collection(
  p_route uuid, p_weight numeric, p_material int, p_condition material_condition,
  p_origin text default null, p_photo text default null
) returns uuid
language plpgsql security definer set search_path = public as
$$
declare
  r    routes%rowtype;
  v_id uuid;
begin
  select * into r from routes
   where id = p_route and collector_id = auth.uid() and status = 'asignada';
  if not found then
    raise exception 'Ruta no encontrada o ya completada';
  end if;
  if not exists (select 1 from offers where id = r.offer_id and status = 'en_proceso') then
    raise exception 'La oferta ya no esta en proceso';
  end if;

  insert into collections(route_id, offer_id, org_id, collector_id, material_type_id,
                          material_condition, weight_kg, origin, spot_id, photo_url)
  values (r.id, r.offer_id, r.org_id, r.collector_id, p_material,
          p_condition, p_weight, p_origin, r.spot_id, p_photo)
  returning id into v_id;

  update routes set status = 'completada' where id = r.id;
  if r.spot_id is not null then
    update spots set status = 'recogido' where id = r.spot_id;
  end if;
  return v_id;
end
$$;

-- ---------- RPC: organizacion aprueba o rechaza la entrega ----------
create function public.review_collection(p_collection uuid, p_approve boolean) returns void
language plpgsql security definer set search_path = public as
$$
declare
  c     collections%rowtype;
  v_pts int;
begin
  if not can_manage_org() then
    raise exception 'Solo una organizacion puede revisar entregas';
  end if;

  select * into c from collections
   where id = p_collection and org_id = my_org() and review = 'pendiente'
   for update;
  if not found then
    raise exception 'Entrega no encontrada o ya revisada';
  end if;

  update collections
     set review = case when p_approve then 'aprobada'::review_status else 'rechazada'::review_status end
   where id = c.id;

  if p_approve then
    select (c.weight_kg * points_per_kg)::int into v_pts
      from material_types where id = c.material_type_id;
    insert into rewards_ledger(profile_id, points, reason, collection_id)
    values (c.collector_id, coalesce(v_pts, 0), 'Entrega aprobada', c.id);
  end if;
end
$$;

-- ---------- RPC: organizacion envia el lote cuando la oferta esta completa ----------
create function public.ship_batch(p_offer uuid) returns uuid
language plpgsql security definer set search_path = public as
$$
declare
  o       offers%rowtype;
  v_total numeric;
  v_ship  uuid;
  v_code  text;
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

  v_code := 'LOTE-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));

  insert into shipments(offer_id, org_id, code, total_kg)
  values (p_offer, o.accepted_by_org, v_code, v_total)
  returning id into v_ship;

  insert into shipment_items(shipment_id, collection_id)
  select v_ship, id from collections where offer_id = p_offer and review = 'aprobada';

  return v_ship;
end
$$;

-- ---------- RPC: empresa confirma la recepcion del lote ----------
create function public.confirm_receipt(p_shipment uuid, p_received_kg numeric default null) returns void
language plpgsql security definer set search_path = public as
$$
declare v_s shipments%rowtype;
begin
  select sh.* into v_s
    from shipments sh join offers o on o.id = sh.offer_id
   where sh.id = p_shipment and o.company_id = auth.uid() and sh.status = 'enviado'
   for update of sh;
  if not found then
    raise exception 'Lote no encontrado o ya confirmado';
  end if;

  update shipments
     set status = 'recibido',
         received_kg = coalesce(p_received_kg, total_kg),
         received_at = now()
   where id = v_s.id;

  update offers set status = 'completada' where id = v_s.offer_id;
end
$$;

-- ---------- Vistas ----------
create view offer_progress with (security_invoker = true) as
select o.id as offer_id,
       o.quantity_kg,
       coalesce(sum(c.weight_kg) filter (where c.review = 'aprobada'), 0)  as approved_kg,
       coalesce(sum(c.weight_kg) filter (where c.review = 'pendiente'), 0) as pending_kg
from offers o
left join collections c on c.offer_id = o.id
group by o.id;

create view leaderboard as
select p.id as profile_id,
       p.full_name,
       sum(r.points)::int as points,
       (select coalesce(sum(c.weight_kg), 0)
          from collections c
         where c.collector_id = p.id and c.review = 'aprobada') as kg
from profiles p
join rewards_ledger r on r.profile_id = p.id
group by p.id, p.full_name;

create view impact_stats as
select
  (select coalesce(sum(received_kg), 0) from shipments where status = 'recibido')        as kg_recovered,
  (select count(*) from offers  where status = 'completada')                              as offers_completed,
  (select count(*) from spots   where status = 'recogido')                                as spots_cleaned,
  (select count(*) from profiles where role in ('reciclador','organizacion'))             as collectors,
  (select coalesce(sum(total_value), 0) from offers where status = 'completada')          as cop_paid;

-- ---------- RLS ----------
alter table organizations   enable row level security;
alter table profiles        enable row level security;
alter table material_types  enable row level security;
alter table spots           enable row level security;
alter table offers          enable row level security;
alter table routes          enable row level security;
alter table collections     enable row level security;
alter table shipments       enable row level security;
alter table shipment_items  enable row level security;
alter table rewards_ledger  enable row level security;

create policy organizations_read on organizations for select to authenticated using (true);
create policy material_types_read on material_types for select to authenticated using (true);

create policy profiles_read on profiles for select to authenticated using (true);
create policy profiles_update_own on profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and role = my_role() and org_id is not distinct from my_org());

create policy spots_read on spots for select to authenticated using (true);
create policy spots_insert on spots for insert to authenticated
  with check (reporter_id = auth.uid() and my_role() in ('avistador','reciclador'));
create policy spots_update_own on spots for update to authenticated
  using (reporter_id = auth.uid()) with check (reporter_id = auth.uid());

create policy offers_read on offers for select to authenticated using (true);
create policy offers_insert on offers for insert to authenticated
  with check (company_id = auth.uid() and my_role() = 'empresa' and status = 'pendiente');
-- la empresa solo edita/cancela mientras la oferta esta pendiente
create policy offers_update_company on offers for update to authenticated
  using (company_id = auth.uid() and status = 'pendiente')
  with check (company_id = auth.uid() and status in ('pendiente','cancelada') and accepted_by_org is null);

create policy routes_read on routes for select to authenticated
  using (collector_id = auth.uid()
         or org_id = my_org()
         or exists (select 1 from offers o where o.id = offer_id and o.company_id = auth.uid()));

create policy collections_read on collections for select to authenticated
  using (collector_id = auth.uid()
         or org_id = my_org()
         or exists (select 1 from offers o where o.id = offer_id and o.company_id = auth.uid()));

create policy shipments_read on shipments for select to authenticated
  using (org_id = my_org()
         or exists (select 1 from offers o where o.id = offer_id and o.company_id = auth.uid()));

create policy shipment_items_read on shipment_items for select to authenticated
  using (exists (select 1 from shipments sh where sh.id = shipment_id));

create policy rewards_read_own on rewards_ledger for select to authenticated
  using (profile_id = auth.uid());

-- ---------- Permisos ----------
grant usage on schema public to authenticated;
grant select on all tables in schema public to authenticated;
grant insert, update on spots, offers, profiles to authenticated;
grant execute on all functions in schema public to authenticated;

-- ---------- Storage y Realtime (solo existen en Supabase) ----------
do $$
begin
  if exists (select 1 from pg_namespace where nspname = 'storage') then
    insert into storage.buckets(id, name, public) values ('evidence', 'evidence', true)
    on conflict do nothing;
    execute $p$create policy evidence_read on storage.objects for select using (bucket_id = 'evidence')$p$;
    execute $p$create policy evidence_upload on storage.objects for insert to authenticated with check (bucket_id = 'evidence')$p$;
  end if;
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table offers, collections, shipments, spots;
  end if;
end
$$;
