import Link from "next/link";
import { Etiqueta, etiquetaTipo, Foto } from "@/components/ui/basicos";
import { IconoCandado } from "@/components/ui/iconos";
import { fechaCorta } from "@/lib/edad";
import type { Recuerdo } from "@/lib/tipos";

/** Tarjeta pequeña con foto arriba (Inicio, cuadrículas). */
export function TarjetaRecuerdoCompacta({ r, indice = 0 }: { r: Recuerdo; indice?: number }) {
  const et = r.cumplemes ? { texto: "Cumplemes", color: "lavanda" as const } : etiquetaTipo[r.tipo];
  const extra = r.fotos.length > 1 ? ` · ${r.fotos.length} fotos` : "";
  return (
    <article className="tarjeta flex flex-col p-3.5">
      <Foto url={r.fotos[0]} indice={indice} className="h-[150px] lg:h-[170px]" alt={r.titulo}>
        <Etiqueta color={et.color} className="absolute left-2.5 top-2.5 h-[26px]">{et.texto}</Etiqueta>
      </Foto>
      <h3 className="t-h3 mt-3 truncate text-[15px] lg:text-[17px]">{r.titulo}</h3>
      <p className="t-small truncate">{fechaCorta(r.fecha)} · {r.autor}{extra}</p>
    </article>
  );
}

/** Tarjeta de la línea del tiempo. */
function Editar({ id }: { id: string }) {
  return (
    <Link href={`/recuerdo/${id}/editar`} className="text-xs font-extrabold text-durazno-fuerte hover:underline">
      Editar
    </Link>
  );
}

export function TarjetaRecuerdo({ r, editable = false }: { r: Recuerdo; editable?: boolean }) {
  if (r.cumplemes) {
    return (
      <article className="rounded-tarjeta bg-lavanda-suave p-4 lg:p-6">
        <div className="flex items-center justify-between">
          <Etiqueta className="border-0 bg-superficie text-lavanda-fuerte">Cumplemes</Etiqueta>
          <span className="t-small">{fechaCorta(r.fecha)}</span>
        </div>
        <h3 className="t-h2 mt-2.5 lg:text-[28px] lg:leading-[34px]">{r.titulo}</h3>
        {r.texto && <p className="mt-1 text-[15px] text-tinta-2">{r.texto}</p>}
        <Galeria fotos={r.fotos} titulo={r.titulo} />
        {editable && <div className="mt-3 text-right"><Editar id={r.id} /></div>}
      </article>
    );
  }
  const et = etiquetaTipo[r.tipo];
  return (
    <article className="tarjeta p-4 lg:p-5">
      <div className="flex items-center justify-between gap-2">
        <Etiqueta color={et.color}>{r.tipo === "hito" ? "Hito · Primera vez" : et.texto}</Etiqueta>
        <span className="t-small">{fechaCorta(r.fecha)}</span>
      </div>
      <h3 className="t-h3 mt-2.5">{r.titulo}</h3>
      {r.texto && <p className="t-small mt-1 whitespace-pre-line">{r.texto}</p>}
      {r.fotos.length > 0 && <Galeria fotos={r.fotos} titulo={r.titulo} />}
      <div className="mt-3 flex items-center justify-between">
        <span className="t-small">{r.autor === "Tú" ? "Lo agregaste tú" : `${r.autor} lo agregó`}</span>
        <span className="flex items-center gap-4">
          {editable && <Editar id={r.id} />}
          <span className="inline-flex items-center gap-1 text-xs font-bold text-salvia-fuerte">
            <IconoCandado tam={12} strokeWidth={2.6} /> Familia
          </span>
        </span>
      </div>
    </article>
  );
}

function Galeria({ fotos, titulo }: { fotos: string[]; titulo: string }) {
  const visibles = fotos.length ? fotos.slice(0, 4) : [null, null, null];
  const resto = fotos.length - visibles.length;
  return (
    <div className="mt-3 grid grid-cols-3 gap-2 lg:grid-cols-4 lg:gap-3">
      {visibles.map((url, i) => (
        <Foto key={i} url={url} indice={i + 2} alt={`${titulo} ${i + 1}`} className={`h-[84px] lg:h-[180px] ${i === 3 ? "hidden lg:block" : ""}`}>
          {resto > 0 && i === visibles.length - 1 && (
            <span className="absolute inset-0 grid place-items-center bg-inverso/40 text-lg font-extrabold text-sobre-acento">+{resto}</span>
          )}
        </Foto>
      ))}
    </div>
  );
}
