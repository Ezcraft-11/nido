import type { Metadata } from "next";
import { Suspense } from "react";
import { ListaHistoria, type GrupoMes } from "@/components/app/listas";
import { Esqueleto } from "@/components/ui/basicos";
import { BotonLink } from "@/components/ui/boton";
import { obtenerHistoria } from "@/lib/datos";
import { edadExacta, mesAnio, textoEdad } from "@/lib/edad";

export const metadata: Metadata = { title: "Su historia" };

async function Contenido() {
  const { ctx, recuerdos } = await obtenerHistoria();
  const grupos = new Map<string, GrupoMes>();
  for (const r of recuerdos) {
    const clave = r.fecha.slice(0, 7);
    if (!grupos.has(clave)) {
      const fin = `${clave}-28`; // un día representativo del mes para la etiqueta de edad
      const edad = edadExacta(ctx.bebe.fechaNacimiento, fin < ctx.bebe.fechaNacimiento ? ctx.bebe.fechaNacimiento : fin);
      const etiqueta = edad.meses === 0 ? "Recién nacido" : textoEdad({ ...edad, dias: 0 });
      grupos.set(clave, { clave, titulo: `${mesAnio(r.fecha)} · ${etiqueta}`, recuerdos: [] });
    }
    grupos.get(clave)!.recuerdos.push(r);
  }

  if (!recuerdos.length) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-tarjeta border-[1.5px] border-dashed border-borde px-6 py-14 text-center">
        <p className="t-h3">La historia de {ctx.bebe.nombre} empieza aquí</p>
        <p className="t-small max-w-[340px]">Cada foto, hito y nota que guarden aparecerá en orden, mes a mes.</p>
        {ctx.rol !== "lector" && <BotonLink href="/recuerdo/nuevo" tamano="chico">Guardar el primer recuerdo</BotonLink>}
      </div>
    );
  }
  return <ListaHistoria grupos={[...grupos.values()]} editable={ctx.rol !== "lector"} />;
}

export default function Historia() {
  return (
    <div className="aparecer mx-auto flex max-w-[760px] flex-col gap-5">
      <h1 className="t-h1 lg:text-[32px] lg:leading-[38px]">Su historia</h1>
      <Suspense fallback={<div className="flex flex-col gap-4"><Esqueleto className="h-9 w-80" /><Esqueleto className="h-[240px]" /><Esqueleto className="h-[160px]" /></div>}>
        <Contenido />
      </Suspense>
    </div>
  );
}
