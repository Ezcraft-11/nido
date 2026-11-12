import type { Metadata } from "next";
import { Suspense } from "react";
import { GraficaCrecimiento } from "@/components/app/grafica-crecimiento";
import { Esqueleto } from "@/components/ui/basicos";
import { BotonLink } from "@/components/ui/boton";
import { IconoInfo, IconoMas } from "@/components/ui/iconos";
import { obtenerCrecimiento } from "@/lib/datos";
import { fechaCorta } from "@/lib/edad";

export const metadata: Metadata = { title: "Crecimiento" };

async function Contenido() {
  const { ctx, medidas } = await obtenerCrecimiento();
  const historial = [...medidas].reverse();
  const conPeso = medidas.filter((m) => m.pesoKg !== null);
  const ganancia = conPeso.length > 1 ? +(conPeso.at(-1)!.pesoKg! - conPeso[0].pesoKg!).toFixed(2) : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
      <div className="flex flex-col gap-4">
        {ctx.rol !== "lector" && (
          <BotonLink href="/recuerdo/nuevo?tipo=medida" tamano="chico" className="self-end lg:hidden">
            <IconoMas tam={16} strokeWidth={2.8} /> Medida
          </BotonLink>
        )}
        <GraficaCrecimiento medidas={medidas} nacimiento={ctx.bebe.fechaNacimiento} sexo={ctx.bebe.sexo} nombre={ctx.bebe.nombre} />
      </div>

      <aside className="flex flex-col gap-4">
        {ganancia !== null && (
          <section className="tarjeta p-5">
            <h2 className="t-cap">Resumen</h2>
            <p className="mt-3 flex justify-between text-[15px]"><span>Desde que nació</span><b>+{ganancia} kg</b></p>
            <p className="mt-2 flex justify-between text-[15px]"><span>Medidas registradas</span><b>{medidas.length}</b></p>
          </section>
        )}
        <section className="flex gap-3 rounded-tarjeta bg-salvia-suave p-4">
          <IconoInfo className="shrink-0 text-salvia-fuerte" />
          <p className="t-small text-tinta">
            Las curvas son una referencia aproximada de la OMS. Cada bebé crece a su ritmo: consulta siempre con tu pediatra.
          </p>
        </section>
        <section className="tarjeta px-5 py-2">
          <h2 className="t-cap pb-1 pt-3">Historial</h2>
          {historial.length === 0 && <p className="t-small py-4">Aún no hay medidas.</p>}
          <ul>
            {historial.map((m, i) => {
              const anterior = historial[i + 1];
              const dif = anterior?.pesoKg && m.pesoKg ? +(m.pesoKg - anterior.pesoKg).toFixed(2) : null;
              return (
                <li key={m.id} className="flex h-[52px] items-center justify-between gap-3 border-b border-borde last:border-0">
                  <span className="text-[15px]">{fechaCorta(m.fecha)}</span>
                  <span className="t-h3 text-[15px]">{[m.pesoKg && `${m.pesoKg} kg`, m.tallaCm && `${m.tallaCm} cm`].filter(Boolean).join(" · ")}</span>
                  <span className="w-10 text-right text-[13px] font-extrabold text-salvia-fuerte">{dif !== null ? `${dif >= 0 ? "+" : ""}${dif}` : ""}</span>
                </li>
              );
            })}
          </ul>
        </section>
      </aside>
    </div>
  );
}

export default function Crecimiento() {
  return (
    <div className="aparecer flex flex-col gap-5">
      <header className="flex items-center justify-between">
        <h1 className="t-h1 lg:text-[32px] lg:leading-[38px]">Crecimiento</h1>
        <BotonLink href="/recuerdo/nuevo?tipo=medida" tamano="chico" className="hidden h-[46px] lg:inline-flex">
          <IconoMas tam={18} strokeWidth={2.6} /> Nueva medida
        </BotonLink>
      </header>
      <Suspense fallback={<Esqueleto className="h-[420px]" />}>
        <Contenido />
      </Suspense>
    </div>
  );
}
