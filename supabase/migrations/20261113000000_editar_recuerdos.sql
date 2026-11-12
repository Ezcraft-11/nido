-- =====================================================================
-- Nido · editar y borrar recuerdos
-- Liga cada medida con su recuerdo para poder editarla y que se borre
-- junto con él.
-- =====================================================================

alter table public.medidas
  add column if not exists recuerdo_id uuid references public.recuerdos (id) on delete cascade;
create index if not exists medidas_recuerdo_idx on public.medidas (recuerdo_id);

-- Medidas guardadas antes de este cambio: se ligan con el recuerdo de tipo
-- "medida" del mismo bebé y la misma fecha (uno a uno).
with pares as (
  select distinct on (m.id) m.id as medida_id, r.id as recuerdo_id
  from public.medidas m
  join public.recuerdos r
    on r.bebe_id = m.bebe_id and r.fecha = m.fecha and r.tipo = 'medida'
  where m.recuerdo_id is null
    and not exists (select 1 from public.medidas o where o.recuerdo_id = r.id)
  order by m.id, r.creado
)
update public.medidas m set recuerdo_id = p.recuerdo_id
from pares p where m.id = p.medida_id;
