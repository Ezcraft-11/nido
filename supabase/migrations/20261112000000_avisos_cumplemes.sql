-- =====================================================================
-- Nido · avisos de cumplemes por correo
-- Cada mañana un cron (Vercel) pide la lista de destinatarios con la
-- clave secreta del servidor y envía los correos con Resend.
-- =====================================================================

-- Preferencia por persona (se puede apagar desde Familia o desde el correo).
alter table public.perfiles
  add column if not exists avisos_correo boolean not null default true,
  add column if not exists token_baja uuid not null default gen_random_uuid();
create unique index if not exists perfiles_token_baja_idx on public.perfiles (token_baja);

-- Registro de envíos: evita mandar dos veces el mismo aviso.
create table if not exists public.avisos_enviados (
  bebe_id     uuid not null references public.bebes (id) on delete cascade,
  user_id     uuid not null references auth.users (id) on delete cascade,
  fecha       date not null,          -- día del cumplemes
  tipo        text not null check (tipo in ('manana', 'hoy')),
  enviado     timestamptz not null default now(),
  primary key (bebe_id, user_id, fecha, tipo)
);
-- RLS sin políticas: solo el servidor (clave secreta) puede leer o escribir.
alter table public.avisos_enviados enable row level security;

-- Destinatarios: bebés + miembros de su familia con avisos activos.
-- Solo el rol del servidor puede llamarla (expone correos).
create or replace function public.avisos_destinatarios()
returns table (
  bebe_id uuid, bebe_nombre text, fecha_nacimiento date,
  user_id uuid, email text, nombre text, token_baja uuid
)
language sql stable security definer set search_path = '' as $$
  select b.id, b.nombre, b.fecha_nacimiento, m.user_id, u.email::text, p.nombre, p.token_baja
  from public.bebes b
  join public.miembros m on m.familia_id = b.familia_id
  join public.perfiles p on p.id = m.user_id
  join auth.users u on u.id = m.user_id
  where p.avisos_correo and u.email is not null;
$$;
revoke all on function public.avisos_destinatarios() from public, anon, authenticated;
grant execute on function public.avisos_destinatarios() to service_role;

-- Baja con un clic desde el correo (sin iniciar sesión). El token es
-- aleatorio y solo sirve para apagar los avisos de su dueño.
create or replace function public.baja_avisos(p_token uuid)
returns boolean
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  update public.perfiles set avisos_correo = false where token_baja = p_token;
  get diagnostics n = row_count;
  return n > 0;
end;
$$;
revoke all on function public.baja_avisos(uuid) from public;
grant execute on function public.baja_avisos(uuid) to anon, authenticated;
