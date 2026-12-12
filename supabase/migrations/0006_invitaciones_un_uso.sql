-- =====================================================================
-- 0006 - Invitaciones de un solo uso que caducan a los 15 minutos
-- Ejecutar despues de 0004_invitaciones_y_roles.sql (y junto con ella si
-- aun no esta aplicada). Vale antes o despues de 0005.
--
-- En 0004 cada organizacion tenia un codigo fijo: compartido en un grupo,
-- dejaba entrar a cualquiera. Desde aqui:
--
-- 1. La organizacion genera un codigo por reciclador con create_invite().
--    Sirve para un solo registro o join_organization y caduca a los 15
--    minutos. Al usarse queda marcado (used_at, used_by) de forma atomica:
--    dos personas no pueden usar el mismo codigo.
-- 2. revoke_invite(p_code) anula un codigo sin usar.
-- 3. La organizacion lee su historial en organization_invites (RLS de 0004:
--    solo la cuenta de la organizacion, nunca sus miembros).
-- 4. Ya no hay codigo fijo: se quitan my_invite_code() y
--    regenerate_invite_code(), y una organizacion nueva no recibe codigo
--    automatico. Los codigos de 0004 que no se usaron quedan anulados.
--
-- Sin cambios de firma en el registro (options.data.invite_code),
-- invite_code_is_valid(p_code) ni join_organization(p_code).
-- =====================================================================

-- ---------- Tabla: varias invitaciones por organizacion ----------
alter table public.organization_invites drop constraint organization_invites_pkey;
alter table public.organization_invites
  add column id         uuid primary key default gen_random_uuid(),
  add column expires_at timestamptz not null default now() + interval '15 minutes',
  add column used_at    timestamptz,
  add column used_by    uuid references public.profiles(id) on delete set null,
  add column revoked_at timestamptz;
create index organization_invites_org_idx on public.organization_invites(org_id, created_at desc);

-- Los codigos fijos de 0004 ya pudieron circular: se anulan.
update public.organization_invites set revoked_at = now() where used_at is null;

-- ---------- Sin codigo automatico al crear la organizacion ----------
drop trigger organizations_issue_invite on public.organizations;
drop function public.organizations_issue_invite();
drop function public.my_invite_code();
drop function public.regenerate_invite_code();

-- ---------- Internas ----------
-- Normaliza lo que escribe la persona (minusculas, espacios, guiones, con o
-- sin prefijo RYG). Devuelve RYG-XXXX-XXXX o null si no tiene 8 caracteres.
create function public.normalize_invite_code(p_code text) returns text
language plpgsql immutable set search_path = public as
$$
declare v_clean text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
begin
  if length(v_clean) = 11 and left(v_clean, 3) = 'RYG' then
    v_clean := substr(v_clean, 4);
  end if;
  if length(v_clean) <> 8 then
    return null;
  end if;
  return 'RYG-' || substr(v_clean, 1, 4) || '-' || substr(v_clean, 5, 4);
end
$$;

-- Nueva invitacion de un solo uso. Reintenta si el codigo ya existe
-- (los codigos no se reutilizan nunca, ni usados ni vencidos).
create or replace function public.issue_invite_code(p_org uuid) returns text
language plpgsql volatile security definer set search_path = public as
$$
declare v_code text;
begin
  for attempt in 1..10 loop
    v_code := generate_invite_code();
    begin
      insert into organization_invites(org_id, code, expires_at)
      values (p_org, v_code, now() + interval '15 minutes');
      return v_code;
    exception when unique_violation then
      -- el codigo ya existe: se genera otro
    end;
  end loop;
  raise exception 'No se pudo generar un codigo de invitacion';
end
$$;

-- Organizacion de un codigo vigente: sin usar, sin anular, sin vencer y de
-- una organizacion no individual. No lo consume.
create or replace function public.org_for_invite(p_code text) returns uuid
language sql stable security definer set search_path = public as
$$
  select i.org_id
    from organization_invites i
    join organizations o on o.id = i.org_id
   where i.code = normalize_invite_code(p_code)
     and i.used_at is null
     and i.revoked_at is null
     and i.expires_at > now()
     and not o.is_individual
$$;

-- Consume el codigo para p_user y devuelve su organizacion, o null si ya no
-- esta vigente. El update bloquea la fila: con dos usos simultaneos, el
-- segundo espera y ya no cumple used_at is null.
create function public.consume_invite(p_code text, p_user uuid) returns uuid
language plpgsql volatile security definer set search_path = public as
$$
declare v_org uuid;
begin
  update organization_invites i
     set used_at = now(), used_by = p_user
    from organizations o
   where o.id = i.org_id
     and i.code = normalize_invite_code(p_code)
     and i.used_at is null
     and i.revoked_at is null
     and i.expires_at > now()
     and not o.is_individual
  returning i.org_id into v_org;
  return v_org;
end
$$;

-- ---------- RPC: la organizacion genera y anula invitaciones ----------
create function public.create_invite() returns jsonb
language plpgsql volatile security definer set search_path = public as
$$
declare v_code text;
begin
  if my_role() is distinct from 'organizacion' or my_org() is null then
    raise exception 'Solo una organizacion puede generar codigos de invitacion';
  end if;
  v_code := issue_invite_code(my_org());
  return (select jsonb_build_object('code', code, 'expires_at', expires_at)
            from organization_invites where code = v_code);
end
$$;

create function public.revoke_invite(p_code text) returns void
language plpgsql volatile security definer set search_path = public as
$$
begin
  if my_role() is distinct from 'organizacion' or my_org() is null then
    raise exception 'Solo una organizacion puede anular codigos de invitacion';
  end if;
  update organization_invites
     set revoked_at = now()
   where code = normalize_invite_code(p_code)
     and org_id = my_org()
     and used_at is null
     and revoked_at is null;
  if not found then
    raise exception 'Codigo no encontrado, ya usado o ya anulado';
  end if;
end
$$;

-- ---------- Alta de usuario: el miembro consume su codigo ----------
-- Igual que en 0004, salvo que el codigo se marca como usado. Se consume
-- despues de crear el perfil (used_by apunta a profiles); si otro lo uso
-- entre medias, el alta falla y se deshace entera.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as
$$
declare
  v_role   user_role := coalesce(new.raw_user_meta_data->>'role', 'avistador')::user_role;
  v_sub    text      := new.raw_user_meta_data->>'subrole';
  v_name   text      := coalesce(new.raw_user_meta_data->>'full_name', '');
  v_comp   text      := new.raw_user_meta_data->>'company_name';
  v_code   text      := new.raw_user_meta_data->>'invite_code';
  v_org    uuid;
  v_invite boolean   := false;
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
      v_org := org_for_invite(v_code);
      if v_org is null then
        raise exception 'Codigo de invitacion no valido o vencido';
      end if;
      v_invite := true;
    end if;
  elsif v_role = 'avistador' then
    v_sub := coalesce(v_sub, 'persona');
  else
    v_sub := null;
  end if;

  insert into profiles(id, role, subrole, full_name, company_name, phone, org_id)
  values (new.id, v_role, v_sub, v_name, v_comp, new.raw_user_meta_data->>'phone', v_org);

  if v_invite and consume_invite(v_code, new.id) is distinct from v_org then
    raise exception 'Codigo de invitacion no valido o vencido';
  end if;
  return new;
end
$$;

-- ---------- RPC: unirse con codigo (lo consume) ----------
create or replace function public.join_organization(p_code text) returns uuid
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

  v_org := consume_invite(p_code, auth.uid());
  if v_org is null then
    raise exception 'Codigo de invitacion no valido o vencido';
  end if;

  update profiles set role = 'reciclador', subrole = 'miembro', org_id = v_org where id = auth.uid();
  return v_org;
end
$$;

-- ---------- Permisos ----------
-- Supabase da execute por defecto a anon y authenticated en funciones nuevas.
revoke execute on function public.normalize_invite_code(text)      from public, anon, authenticated;
revoke execute on function public.consume_invite(text, uuid)       from public, anon, authenticated;
revoke execute on function public.create_invite()                  from public, anon, authenticated;
revoke execute on function public.revoke_invite(text)              from public, anon, authenticated;

grant execute on function public.create_invite()     to authenticated;
grant execute on function public.revoke_invite(text) to authenticated;
