import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { borrarBebe } from "@/acciones/bebes";
import { BotonConfirmar } from "@/components/app/boton-confirmar";
import { FormularioBebe } from "@/components/app/formulario-bebe";
import { Esqueleto } from "@/components/ui/basicos";
import { obtenerBebe } from "@/lib/datos";
import { hoyISO } from "@/lib/edad";

export const metadata: Metadata = { title: "Editar bebé" };

async function Contenido({ params }: { params: PageProps<"/bebe/[id]/editar">["params"] }) {
  const { id } = await params;
  const { ctx, bebe } = await obtenerBebe(id);
  if (ctx.rol === "lector") redirect("/familia");
  if (!bebe) notFound();
  return (
    <>
      <FormularioBebe hoy={hoyISO()} modo="editar" bebe={bebe} />
      {ctx.rol === "admin" && ctx.bebes.length > 1 && (
        <div className="mt-4 flex flex-col items-center gap-1 border-t border-borde pt-6 text-center">
          <BotonConfirmar
            accion={borrarBebe}
            campos={{ id: bebe.id }}
            texto={`Borrar a ${bebe.nombre} del nido`}
            pendiente="Borrando…"
            pregunta={`¿Borrar a ${bebe.nombre} con TODOS sus recuerdos, fotos, hitos y medidas? No se puede deshacer.`}
          />
          <p className="t-small">Se borran todos sus recuerdos y fotos.</p>
        </div>
      )}
    </>
  );
}

export default function EditarBebe({ params }: PageProps<"/bebe/[id]/editar">) {
  return (
    <div className="aparecer mx-auto flex max-w-[520px] flex-col gap-5">
      <h1 className="t-h1">Editar datos</h1>
      <Suspense fallback={<Esqueleto className="h-[420px]" />}>
        <Contenido params={params} />
      </Suspense>
    </div>
  );
}
