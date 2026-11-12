"use client";

import { useState } from "react";
import { Etiqueta } from "@/components/ui/basicos";
import { diasEntre, fechaCorta } from "@/lib/edad";
import { curvaOMS, lecturaRango, type Indicador } from "@/lib/oms";
import type { Medida, Sexo } from "@/lib/tipos";

type Props = { medidas: Medida[]; nacimiento: string; sexo: Sexo | null; nombre: string; grande?: boolean };

const ANCHO = 360;
const ALTO = 220;
const M = { izq: 30, der: 20, arr: 16, aba: 22 };

export function GraficaCrecimiento({ medidas, nacimiento, sexo, nombre, grande = false }: Props) {
  const [ind, setInd] = useState<Indicador>("peso");
  const unidad = ind === "peso" ? "kg" : "cm";
  const puntos = medidas
    .map((m) => ({ fecha: m.fecha, mes: diasEntre(nacimiento, m.fecha) / 30.4375, v: ind === "peso" ? m.pesoKg : m.tallaCm }))
    .filter((p): p is { fecha: string; mes: number; v: number } => p.v !== null && p.mes >= 0);

  const curva = curvaOMS(ind, sexo);
  const ultimo = puntos.at(-1);
  // Ventana: al menos 6 meses, hasta 12, siguiendo la edad de la última medida.
  const maxMes = Math.min(12, Math.max(6, Math.ceil((ultimo?.mes ?? 0) + 1)));
  const rango = curva.p97.slice(0, maxMes + 1).concat(curva.p3.slice(0, maxMes + 1), puntos.map((p) => p.v));
  const minV = Math.floor(Math.min(...rango) - (ind === "peso" ? 0.5 : 2));
  const maxV = Math.ceil(Math.max(...rango) + (ind === "peso" ? 0.5 : 2));

  const x = (mes: number) => M.izq + (mes / maxMes) * (ANCHO - M.izq - M.der);
  const y = (v: number) => ALTO - M.aba - ((v - minV) / (maxV - minV)) * (ALTO - M.arr - M.aba);
  const meses = Array.from({ length: maxMes + 1 }, (_, i) => i);
  const linea = (serie: number[]) => meses.map((m, i) => `${i ? "L" : "M"}${x(m).toFixed(1)} ${y(serie[m]).toFixed(1)}`).join(" ");
  const banda = `${linea(curva.p97)} ${[...meses].reverse().map((m) => `L${x(m).toFixed(1)} ${y(curva.p3[m]).toFixed(1)}`).join(" ")} Z`;
  const ruta = puntos.map((p, i) => `${i ? "L" : "M"}${x(p.mes).toFixed(1)} ${y(p.v).toFixed(1)}`).join(" ");
  const marcasY = [minV, (minV + maxV) / 2, maxV].map((v) => Math.round(v));
  const lectura = ultimo ? lecturaRango(ultimo.v, curva, ultimo.mes) : null;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex rounded-campo bg-hundido p-1" role="tablist" aria-label="Indicador">
        {(["peso", "talla"] as const).map((k) => (
          <button
            key={k}
            role="tab"
            aria-selected={ind === k}
            onClick={() => setInd(k)}
            className={`h-[38px] flex-1 rounded-xl text-sm font-extrabold transition ${ind === k ? "bg-superficie text-tinta shadow-suave" : "text-tinta-2"}`}
          >
            {k === "peso" ? "Peso" : "Talla"}
          </button>
        ))}
      </div>

      <div className={`tarjeta ${grande ? "p-7" : "px-3 pb-3 pt-4"}`}>
        <div className="flex flex-wrap items-start justify-between gap-3 px-1.5">
          <div>
            <p className={grande ? "t-display" : "t-h1"}>{ultimo ? `${ultimo.v} ${unidad}` : "—"}</p>
            <p className="t-small">{ultimo ? `Última medida · ${fechaCorta(ultimo.fecha)}` : "Aún no hay medidas"}</p>
          </div>
          {lectura && <Etiqueta color={lectura.dentro ? "salvia" : "mantequilla"}>{lectura.etiqueta}</Etiqueta>}
        </div>

        <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} className="mt-2 w-full" role="img" aria-label={`Curva de ${ind} de ${nombre} comparada con la referencia de la OMS`}>
          {marcasY.map((v) => (
            <g key={v}>
              <line x1={M.izq} x2={ANCHO - M.der} y1={y(v)} y2={y(v)} className="stroke-borde" strokeDasharray="3 4" strokeWidth={0.8} />
              <text x={4} y={y(v) + 4} className="fill-tinta-3" fontSize={10}>{v}</text>
            </g>
          ))}
          <path d={banda} className="fill-salvia-suave" />
          <path d={linea(curva.p50)} className="stroke-salvia" strokeWidth={1.6} strokeDasharray="5 5" fill="none" />
          {ruta && <path d={ruta} className="stroke-durazno-fuerte" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
          {puntos.map((p, i) => (
            <circle key={p.fecha + i} cx={x(p.mes)} cy={y(p.v)} r={i === puntos.length - 1 ? 6 : 4.5} className="fill-durazno-fuerte stroke-superficie" strokeWidth={2}>
              <title>{`${fechaCorta(p.fecha)}: ${p.v} ${unidad}`}</title>
            </circle>
          ))}
          {meses.filter((m) => m % 2 === 0).map((m) => (
            <text key={m} x={x(m)} y={ALTO - 6} textAnchor="middle" className="fill-tinta-3" fontSize={10}>
              {m === 0 ? "Nac." : `${m} m`}
            </text>
          ))}
        </svg>

        <div className="flex flex-wrap gap-4 px-1.5 pt-1 text-xs font-bold text-tinta-2">
          <span className="inline-flex items-center gap-1.5"><i className="h-2 w-3.5 rounded bg-durazno-fuerte" />{nombre}</span>
          <span className="inline-flex items-center gap-1.5"><i className="h-2 w-3.5 rounded bg-salvia" />Mediana OMS</span>
          <span className="inline-flex items-center gap-1.5"><i className="h-2 w-3.5 rounded bg-salvia-suave" />Rango típico (P3–P97)</span>
        </div>
      </div>
    </div>
  );
}
