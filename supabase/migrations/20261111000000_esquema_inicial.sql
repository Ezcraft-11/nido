-- =====================================================================
-- Nido · esquema inicial
-- Privacidad: TODA tabla tiene RLS. Un usuario solo ve datos de las
-- familias ("nidos") de las que es miembro. Las fotos viven en un bucket
-- privado con rutas  <familia_id>/<archivo>  y se sirven con URLs firmadas.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Tablas
-- ---------------------------------------------------------------------
create table public.perfiles (
  id      uuid primary key references auth.users (id) on delete cascade,
  nombre  text not null default '' check (char_length(nombre) <= 80),
  creado  timestamptz not null default now()
);

create table public.familias (
  id          uuid primary key default gen_random_uuid(),
  nombre      text not null check (char_length(nombre) between 1 and 80),
  creada_por  uuid references auth.users (id) on delete set null,
  creada      timestamptz not null default now()
);

create table public.miembros (
  familia_id  uuid not null references public.familias (id) on delete cascade,
  user_id     uuid not null references auth.users (id) on delete cascade,
  rol         text not null check (rol in ('admin', 'editor', 'lector')),
  parentesco  text check (char_length(parentesco) <= 40),
  creado      timestamptz not null default now(),
  primary key (familia_id, user_id)
);
create index miembros_user_idx on public.miembros (user_id);

create table public.bebes (
  id                uuid primary key default gen_random_uuid(),
  familia_id        uuid not null references public.familias (id) on delete cascade,
  nombre            text not null check (char_length(nombre) between 1 and 60),
  fecha_nacimiento  date not null check (fecha_nacimiento > date '1990-01-01'),
  sexo              text check (sexo in ('f', 'm')),
  peso_nacer_kg     numeric(4, 2) check (peso_nacer_kg > 0 and peso_nacer_kg < 10),
  talla_nacer_cm    numeric(4, 1) check (talla_nacer_cm > 20 and talla_nacer_cm < 70),
  foto_path         text,
  creado            timestamptz not null default now()
);
create index bebes_familia_idx on public.bebes (familia_id);

create table public.recuerdos (
  id          uuid primary key default gen_random_uuid(),
  familia_id  uuid not null references public.familias (id) on delete cascade,
  bebe_id     uuid not null references public.bebes (id) on delete cascade,
  autor_id    uuid references auth.users (id) on delete set null,
  tipo        text not null check (tipo in ('momento', 'hito', 'medida', 'nota')),
  titulo      text not null check (char_length(titulo) between 1 and 120),
  texto       text check (char_length(texto) <= 4000),
  fecha       date not null,
  solo_admins boolean not null default false,
  cumplemes   int check (cumplemes > 0),
  creado      timestamptz not null default now()
);
create index recuerdos_bebe_fecha_idx on public.recuerdos (bebe_id, fecha desc);

create table public.recuerdo_fotos (
  id            uuid primary key default gen_random_uuid(),
  recuerdo_id   uuid not null references public.recuerdos (id) on delete cascade,
  familia_id    uuid not null references public.familias (id) on delete cascade,
  storage_path  text not null unique,
  orden         int not null default 0,
  creado        timestamptz not null default now()
);
create index recuerdo_fotos_recuerdo_idx on public.recuerdo_fotos (recuerdo_id);

create table public.medidas (
  id          uuid primary key default gen_random_uuid(),
  familia_id  uuid not null references public.familias (id) on delete cascade,
  bebe_id     uuid not null references public.bebes (id) on delete cascade,
  fecha       date not null,
  peso_kg     numeric(5, 2) check (peso_kg > 0 and peso_kg < 40),
  talla_cm    numeric(5, 1) check (talla_cm > 20 and talla_cm < 150),
  creada_por  uuid references auth.users (id) on delete set null,
  creado      timestamptz not null default now(),
  check (peso_kg is not null or talla_cm is not null)
);
create index medidas_bebe_fecha_idx on public.medidas (bebe_id, fecha);

create table public.hitos_catalogo (
  id         text primary key,
  titulo     text not null,
  categoria  text not null check (categoria in ('motriz', 'social', 'lenguaje', 'alimentacion')),
  desde_mes  int not null,
  hasta_mes  int not null,
  orden      int not null default 0
);

create table public.hitos_bebe (
  id              uuid primary key default gen_random_uuid(),
  familia_id      uuid not null references public.familias (id) on delete cascade,
  bebe_id         uuid not null references public.bebes (id) on delete cascade,
  hito_id         text references public.hitos_catalogo (id),
  titulo_personal text check (char_length(titulo_personal) <= 120),
  fecha           date not null,
  recuerdo_id     uuid references public.recuerdos (id) on delete set null,
  creado          timestamptz not null default now(),
  check (hito_id is not null or titulo_personal is not null),
  unique (bebe_id, hito_id)
);

create table public.invitaciones (
  id            uuid primary key default gen_random_uuid(),
  familia_id    uuid not null references public.familias (id) on delete cascade,
  email         text not null check (email = lower(email) and position('@' in email) > 1),
  rol           text not null check (rol in ('admin', 'editor', 'lector')),
  parentesco    text check (char_length(parentesco) <= 40),
  token         uuid not null unique default gen_random_uuid(),
  invitada_por  uuid references auth.users (id) on delete set null,
  expira        timestamptz not null default now() + interval '7 days',
  aceptada      timestamptz,
  creada        timestamptz not null default now()
);
create index invitaciones_familia_idx on public.invitaciones (familia_id);

-- ---------------------------------------------------------------------
-- Funciones de autorización (security definer para evitar recursión RLS)
-- ---------------------------------------------------------------------
create or replace function public.rol_en(p_familia uuid)
returns text language sql stable security definer set search_path = '' as $$
  select m.rol from public.miembros m
  where m.familia_id = p_familia and m.user_id = auth.uid()
$$;

create or replace function public.es_miembro(p_familia uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.miembros m
    where m.familia_id = p_familia and m.user_id = auth.uid()
  )
$$;

create or replace function public.puede_editar(p_familia uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(public.rol_en(p_familia) in ('admin', 'editor'), false)
$$;

create or replace function public.es_admin(p_familia uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(public.rol_en(p_familia) = 'admin', false)
$$;

create or replace function public.comparte_familia(p_otro uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.miembros a
    join public.miembros b on b.familia_id = a.familia_id
    where a.user_id = auth.uid() and b.user_id = p_otro
  )
$$;

-- Primer segmento de una ruta de Storage como uuid (null si no es válido).
create or replace function public.familia_de_ruta(p_ruta text)
returns uuid language plpgsql immutable set search_path = '' as $$
begin
  return split_part(p_ruta, '/', 1)::uuid;
exception when others then
  return null;
end
$$;

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------
alter table public.perfiles        enable row level security;
alter table public.familias        enable row level security;
alter table public.miembros        enable row level security;
alter table public.bebes           enable row level security;
alter table public.recuerdos       enable row level security;
alter table public.recuerdo_fotos  enable row level security;
alter table public.medidas         enable row level security;
alter table public.hitos_catalogo  enable row level security;
alter table public.hitos_bebe      enable row level security;
alter table public.invitaciones    enable row level security;

create policy "perfil propio o de mi familia" on public.perfiles for select to authenticated
  using (id = auth.uid() or public.comparte_familia(id));
create policy "editar perfil propio" on public.perfiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy "ver mis familias" on public.familias for select to authenticated
  using (public.es_miembro(id));
create policy "admin edita familia" on public.familias for update to authenticated
  using (public.es_admin(id)) with check (public.es_admin(id));

create policy "ver miembros de mi familia" on public.miembros for select to authenticated
  using (public.es_miembro(familia_id));
create policy "admin cambia roles" on public.miembros for update to authenticated
  using (public.es_admin(familia_id)) with check (public.es_admin(familia_id));
create policy "admin quita miembros o yo me salgo" on public.miembros for delete to authenticated
  using (public.es_admin(familia_id) or user_id = auth.uid());

create policy "ver bebes" on public.bebes for select to authenticated
  using (public.es_miembro(familia_id));
create policy "crear bebes" on public.bebes for insert to authenticated
  with check (public.puede_editar(familia_id));
create policy "editar bebes" on public.bebes for update to authenticated
  using (public.puede_editar(familia_id)) with check (public.puede_editar(familia_id));
create policy "borrar bebes" on public.bebes for delete to authenticated
  using (public.es_admin(familia_id));

create policy "ver recuerdos" on public.recuerdos for select to authenticated
  using (public.es_miembro(familia_id) and (not solo_admins or public.es_admin(familia_id)));
create policy "crear recuerdos" on public.recuerdos for insert to authenticated
  with check (public.puede_editar(familia_id) and autor_id = auth.uid()
    and exists (select 1 from public.bebes b where b.id = bebe_id and b.familia_id = recuerdos.familia_id));
create policy "editar recuerdos" on public.recuerdos for update to authenticated
  using (public.puede_editar(familia_id)) with check (public.puede_editar(familia_id));
create policy "borrar recuerdos" on public.recuerdos for delete to authenticated
  using (public.puede_editar(familia_id));

create policy "ver fotos" on public.recuerdo_fotos for select to authenticated
  using (public.es_miembro(familia_id));
create policy "crear fotos" on public.recuerdo_fotos for insert to authenticated
  with check (public.puede_editar(familia_id) and public.familia_de_ruta(storage_path) = familia_id
    and exists (select 1 from public.recuerdos r where r.id = recuerdo_id and r.familia_id = recuerdo_fotos.familia_id));
create policy "borrar fotos" on public.recuerdo_fotos for delete to authenticated
  using (public.puede_editar(familia_id));

create policy "ver medidas" on public.medidas for select to authenticated
  using (public.es_miembro(familia_id));
create policy "crear medidas" on public.medidas for insert to authenticated
  with check (public.puede_editar(familia_id)
    and exists (select 1 from public.bebes b where b.id = bebe_id and b.familia_id = medidas.familia_id));
create policy "editar medidas" on public.medidas for update to authenticated
  using (public.puede_editar(familia_id)) with check (public.puede_editar(familia_id));
create policy "borrar medidas" on public.medidas for delete to authenticated
  using (public.puede_editar(familia_id));

create policy "catalogo visible" on public.hitos_catalogo for select to authenticated using (true);

create policy "ver hitos" on public.hitos_bebe for select to authenticated
  using (public.es_miembro(familia_id));
create policy "crear hitos" on public.hitos_bebe for insert to authenticated
  with check (public.puede_editar(familia_id)
    and exists (select 1 from public.bebes b where b.id = bebe_id and b.familia_id = hitos_bebe.familia_id));
create policy "editar hitos" on public.hitos_bebe for update to authenticated
  using (public.puede_editar(familia_id)) with check (public.puede_editar(familia_id));
create policy "borrar hitos" on public.hitos_bebe for delete to authenticated
  using (public.puede_editar(familia_id));

create policy "admin ve invitaciones" on public.invitaciones for select to authenticated
  using (public.es_admin(familia_id));
create policy "admin invita" on public.invitaciones for insert to authenticated
  with check (public.es_admin(familia_id) and invitada_por = auth.uid());
create policy "admin cancela invitacion" on public.invitaciones for delete to authenticated
  using (public.es_admin(familia_id));

-- ---------------------------------------------------------------------
-- Perfil automático al registrarse
-- ---------------------------------------------------------------------
create or replace function public.crear_perfil()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfiles (id, nombre)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'nombre',
                  new.raw_user_meta_data ->> 'full_name',
                  new.raw_user_meta_data ->> 'name', ''), 80)
  );
  return new;
end
$$;

create trigger al_crear_usuario
  after insert on auth.users
  for each row execute function public.crear_perfil();

-- ---------------------------------------------------------------------
-- RPC: crear el nido familiar junto con el primer bebé (onboarding)
-- ---------------------------------------------------------------------
create or replace function public.crear_familia(
  p_bebe_nombre text,
  p_fecha_nacimiento date,
  p_sexo text default null,
  p_peso_nacer_kg numeric default null,
  p_talla_nacer_cm numeric default null,
  p_parentesco text default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_familia uuid;
  v_bebe uuid;
begin
  if auth.uid() is null then
    raise exception 'Necesitas iniciar sesión';
  end if;

  insert into public.familias (nombre, creada_por)
  values ('El nido de ' || p_bebe_nombre, auth.uid())
  returning id into v_familia;

  insert into public.miembros (familia_id, user_id, rol, parentesco)
  values (v_familia, auth.uid(), 'admin', nullif(trim(p_parentesco), ''));

  insert into public.bebes (familia_id, nombre, fecha_nacimiento, sexo, peso_nacer_kg, talla_nacer_cm)
  values (v_familia, trim(p_bebe_nombre), p_fecha_nacimiento, p_sexo, p_peso_nacer_kg, p_talla_nacer_cm)
  returning id into v_bebe;

  if p_peso_nacer_kg is not null or p_talla_nacer_cm is not null then
    insert into public.medidas (familia_id, bebe_id, fecha, peso_kg, talla_cm, creada_por)
    values (v_familia, v_bebe, p_fecha_nacimiento, p_peso_nacer_kg, p_talla_nacer_cm, auth.uid());
  end if;

  return v_bebe;
end
$$;

-- ---------------------------------------------------------------------
-- RPC: invitaciones
-- ---------------------------------------------------------------------
-- Vista previa pública por token (la página de invitación se ve antes de entrar).
create or replace function public.ver_invitacion(p_token uuid)
returns table (familia text, invita text, rol text, email text, expirada boolean, aceptada boolean)
language sql stable security definer set search_path = '' as $$
  select f.nombre, coalesce(nullif(p.nombre, ''), 'Alguien de tu familia'), i.rol, i.email,
         i.expira < now(), i.aceptada is not null
  from public.invitaciones i
  join public.familias f on f.id = i.familia_id
  left join public.perfiles p on p.id = i.invitada_por
  where i.token = p_token
$$;

create or replace function public.aceptar_invitacion(p_token uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v public.invitaciones;
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
begin
  if auth.uid() is null then
    raise exception 'Necesitas iniciar sesión';
  end if;

  select * into v from public.invitaciones where token = p_token for update;
  if not found then raise exception 'Invitación no encontrada'; end if;
  if v.aceptada is not null then raise exception 'Esta invitación ya se usó'; end if;
  if v.expira < now() then raise exception 'La invitación expiró'; end if;
  if v.email <> v_email then
    raise exception 'Esta invitación es para %', v.email;
  end if;

  insert into public.miembros (familia_id, user_id, rol, parentesco)
  values (v.familia_id, auth.uid(), v.rol, v.parentesco)
  on conflict (familia_id, user_id) do nothing;

  update public.invitaciones set aceptada = now() where id = v.id;
  return v.familia_id;
end
$$;

revoke all on function public.crear_familia(text, date, text, numeric, numeric, text) from public, anon;
revoke all on function public.aceptar_invitacion(uuid) from public, anon;
grant execute on function public.crear_familia(text, date, text, numeric, numeric, text) to authenticated;
grant execute on function public.aceptar_invitacion(uuid) to authenticated;
grant execute on function public.ver_invitacion(uuid) to anon, authenticated;

-- ---------------------------------------------------------------------
-- Storage: bucket privado de fotos
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('recuerdos', 'recuerdos', false, 15728640,
        array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'])
on conflict (id) do nothing;

create policy "ver fotos de mi familia" on storage.objects for select to authenticated
  using (bucket_id = 'recuerdos' and public.es_miembro(public.familia_de_ruta(name)));
create policy "subir fotos a mi familia" on storage.objects for insert to authenticated
  with check (bucket_id = 'recuerdos' and public.puede_editar(public.familia_de_ruta(name)));
create policy "borrar fotos de mi familia" on storage.objects for delete to authenticated
  using (bucket_id = 'recuerdos' and public.puede_editar(public.familia_de_ruta(name)));

-- ---------------------------------------------------------------------
-- Catálogo de hitos (guía orientativa, no diagnóstica)
-- ---------------------------------------------------------------------
insert into public.hitos_catalogo (id, titulo, categoria, desde_mes, hasta_mes, orden) values
  ('primera-sonrisa',     'Primera sonrisa',           'social',       1,  2,  1),
  ('sostener-cabeza',     'Sostener la cabeza',        'motriz',       2,  4,  2),
  ('primera-carcajada',   'Primera carcajada',         'social',       3,  4,  3),
  ('tomar-objetos',       'Tomar objetos',             'motriz',       3,  5,  4),
  ('darse-vuelta',        'Darse la vuelta',           'motriz',       4,  6,  5),
  ('balbucear',           'Balbucear sílabas',         'lenguaje',     5,  7,  6),
  ('sentarse-apoyo',      'Sentarse con apoyo',        'motriz',       5,  7,  7),
  ('primera-papilla',     'Primera papilla',           'alimentacion', 6,  6,  8),
  ('reconoce-nombre',     'Reconoce su nombre',        'lenguaje',     6,  9,  9),
  ('primer-diente',       'Primer diente',             'alimentacion', 6, 10, 10),
  ('sentarse-solo',       'Sentarse sin apoyo',        'motriz',       6,  9, 11),
  ('gatear',              'Gatear',                    'motriz',       7, 10, 12),
  ('decir-adios',         'Decir adiós con la mano',   'social',       8, 12, 13),
  ('ponerse-de-pie',      'Ponerse de pie con apoyo',  'motriz',       8, 11, 14),
  ('primera-palabra',     'Primera palabra',           'lenguaje',    10, 14, 15),
  ('comer-solo',          'Comer con sus manos',       'alimentacion', 8, 12, 16),
  ('primeros-pasos',      'Primeros pasos',            'motriz',       9, 15, 17)
on conflict (id) do nothing;
