import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { borrarRecuerdo } from "@/acciones/recuerdos";
import { BotonConfirmar } from "@/components/app/boton-confirmar";
import { FormularioRecuerdo } from "@/components/app/formulario-recuerdo";
import { Esqueleto } from "@/components/ui/basicos";
import { BotonIcono } from "@/components/ui/boton";
import { IconoCerrar } from "@/components/ui/iconos";
import { obtenerRecuerdoEditable } from "@/lib/datos";
import { hoyISO } from "@/lib/edad";

export const metadata: Metadata = { title: "Editar recuerdo" };

async function Contenido({ params }: { params: PageProps<"/recuerdo/[id]/editar">["params"] }) {
  const { id } = await params;
  const { ctx, recuerdo } = await obtenerRecuerdoEditable(id);
  if (ctx.rol === "lector") redirect("/historia");
  if (!recuerdo) notFound();

  return (
    <>
      <FormularioRecuerdo
        familiaId={ctx.familiaId}
        bebeId={ctx.bebe.id}
        rol={ctx.rol}
        hoy={hoyISO()}
        nacimiento={ctx.bebe.fechaNacimiento}
        catalogo={[]}
        inicial={{ tipo: recuerdo.tipo, hito: null, cumplemes: recuerdo.cumplemes, titulo: recuerdo.titulo }}
        editar={recuerdo}
      />
      <div className="mt-8 flex flex-col items-center gap-1 border-t border-borde pt-6 text-center">
        <BotonConfirmar
          accion={borrarRecuerdo}
          campos={{ id: recuerdo.id }}
          texto="Borrar este recuerdo"
          pendiente="Borrando…"
          pregunta={`¿Borrar «${recuerdo.titulo}» y sus fotos? No se puede deshacer.`}
        />
        <p className="t-small">
          {recuerdo.tipo === "hito"
            ? "El hito volverá a quedar pendiente."
            : recuerdo.tipo === "medida"
              ? "También se borrará la medida de la gráfica."
              : "Las fotos se borran para siempre."}
        </p>
      </div>
    </>
  );
}

export default function EditarRecuerdo({ params }: PageProps<"/recuerdo/[id]/editar">) {
  return (
    <div className="aparecer mx-auto max-w-[880px] lg:pt-4">
      <div className="lg:rounded-[32px] lg:bg-superficie lg:p-7 lg:shadow-tarjeta">
        <header className="mb-6 flex items-center justify-between">
          <h1 className="t-h2">Editar recuerdo</h1>
          <BotonIcono href="/historia" aria-label="Cerrar" className="lg:bg-hundido lg:shadow-none"><IconoCerrar /></BotonIcono>
        </header>
        <Suspense fallback={<Esqueleto className="h-[460px]" />}>
          <Contenido params={params} />
        </Suspense>
      </div>
    </div>
  );
}
