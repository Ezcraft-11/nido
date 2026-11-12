import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CambiarBebe } from "@/components/app/cambiar-bebe";
import { TarjetaRecuerdoCompacta } from "@/components/app/tarjeta-recuerdo";
import { Avatar, Esqueleto, Etiqueta } from "@/components/ui/basicos";
import { BotonLink } from "@/components/ui/boton";
import { IconoCamara, IconoCampana, IconoEstrella, IconoMas } from "@/components/ui/iconos";
import { obtenerInicio } from "@/lib/datos";
import {
  diasEntre,
  edadExacta,
  fechaCorta,
  fechaDelDia,
  fechaLarga,
  hoyISO,
  proximoCumplemes,
  saludo,
  textoCumplemes,
} from "@/lib/edad";
import { curvaOMS, lecturaRango } from "@/lib/oms";

export const metadata: Metadata = { title: "Inicio" };

function EsqueletoInicio() {
  return (
    <div className="flex flex-col gap-5">
      <Esqueleto className="h-14 w-64" />
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Esqueleto className="h-[200px]" />
        <Esqueleto className="h-[200px]" />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <Esqueleto key={i} className="h-[230px]" />)}
      </div>
    </div>
  );
}

async function Contenido() {
  const { ctx, recientes, medidas, catalogo, logrados } = await obtenerInicio();
  const { bebe, usuario } = ctx;
  const hoy = hoyISO();
  const edad = edadExacta(bebe.fechaNacimiento, hoy);
  const cumple = proximoCumplemes(bebe.fechaNacimiento, hoy);
  const aviso = textoCumplemes(cumple, bebe.nombre);
  const puedeEditar = ctx.rol !== "lector";

  const hechos = new Set(logrados.map((l) => l.hitoId));
  const sugerido = catalogo
    .filter((h) => !hechos.has(h.id) && h.desdeMes <= edad.meses + 1)
    .sort((a, b) => a.desdeMes - b.desdeMes)[0];

  const ultima = [...medidas].reverse().find((m) => m.pesoKg !== null);
  const mesUltima = ultima ? diasEntre(bebe.fechaNacimiento, ultima.fecha) / 30.4375 : 0;
  const lectura = ultima?.pesoKg ? lecturaRango(ultima.pesoKg, curvaOMS("peso", bebe.sexo), mesUltima) : null;

  const grande = edad.meses >= 12
    ? { n1: Math.floor(edad.meses / 12), u1: Math.floor(edad.meses / 12) === 1 ? "año" : "años", n2: edad.meses % 12, u2: edad.meses % 12 === 1 ? "mes" : "meses" }
    : edad.meses === 0
      ? { n1: edad.dias, u1: edad.dias === 1 ? "día" : "días", n2: null, u2: "" }
      : { n1: edad.meses, u1: edad.meses === 1 ? "mes" : "meses", n2: edad.dias, u2: edad.dias === 1 ? "día" : "días" };

  return (
    <div className="aparecer flex flex-col gap-6">
      {/* Encabezado */}
      <header className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="lg:hidden"><Avatar nombre={bebe.nombre} url={bebe.fotoUrl} tam={48} indice={2} /></span>
          <div>
            <p className="t-small"><span className="hidden lg:inline">{fechaDelDia(hoy)} · </span>{saludo()}, {usuario.nombre}</p>
            <h1 className="t-h2 lg:text-[32px] lg:leading-[38px]">
              <span className="lg:hidden">{bebe.nombre}</span>
              <span className="hidden lg:inline">{saludo()}, {usuario.nombre}</span>
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <a href="#avisos" className="relative grid size-11 place-items-center rounded-full bg-superficie shadow-suave" aria-label={aviso ? `Aviso: ${aviso}` : "Avisos"}>
            <IconoCampana />
            {aviso && <i className="absolute right-[11px] top-2.5 size-[9px] rounded-full border-2 border-superficie bg-durazno-fuerte" />}
          </a>
          {puedeEditar && (
            <BotonLink href="/recuerdo/nuevo" tamano="chico" className="hidden h-[46px] lg:inline-flex">
              <IconoMas tam={18} strokeWidth={2.6} /> Nuevo recuerdo
            </BotonLink>
          )}
        </div>
      </header>
      <CambiarBebe bebes={ctx.bebes} activo={bebe.id} className="-mt-2 lg:hidden" />

      {/* Aviso de cumplemes */}
      {aviso && (
        <section id="avisos" className="flex items-center gap-4 rounded-tarjeta bg-lavanda-suave p-4 lg:p-5">
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-superficie font-serif text-2xl font-semibold text-lavanda-fuerte">
            {cumple.esAnio ? `${cumple.numero / 12}a` : cumple.numero}
          </span>
          <div className="min-w-0 flex-1">
            <p className="t-h3">{aviso} 🎉</p>
            <p className="t-small">{cumple.esHoy ? "Es el momento de su foto mensual." : `Será el ${fechaCorta(cumple.fecha)}. Prepara su foto del mes.`}</p>
          </div>
          {puedeEditar && cumple.esHoy && (
            <BotonLink href={`/recuerdo/nuevo?cumplemes=${cumple.numero}`} tamano="chico" className="hidden sm:inline-flex">
              <IconoCamara tam={18} /> Foto del mes
            </BotonLink>
          )}
        </section>
      )}

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        {/* Edad */}
        <section className="relative overflow-hidden rounded-tarjeta bg-durazno-suave p-6 lg:p-7" aria-label="Edad">
          <div className="absolute -right-10 -top-14 size-[220px] rounded-full bg-superficie/50" aria-hidden="true" />
          <p className="t-cap relative text-durazno-fuerte">Hoy {bebe.nombre} tiene</p>
          <p className="relative mt-2 flex flex-wrap items-baseline gap-x-2">
            <span className="font-serif text-[44px] font-semibold leading-[50px] lg:text-[64px] lg:leading-[70px]">{grande.n1}</span>
            <span className="t-h2 lg:text-[28px]">{grande.u1}</span>
            {grande.n2 !== null && grande.n2 > 0 && (
              <>
                <span className="ml-1.5 font-serif text-[44px] font-semibold leading-[50px] lg:text-[64px] lg:leading-[70px]">{grande.n2}</span>
                <span className="t-h2 lg:text-[28px]">{grande.u2}</span>
              </>
            )}
          </p>
          <p className="t-small relative">Nació el {fechaLarga(bebe.fechaNacimiento)} · {edad.totalDias} días de amor</p>
          {!cumple.esHoy && (
            <span className="relative mt-4 inline-flex h-[30px] items-center rounded-full bg-superficie px-3 text-[13px] font-bold text-durazno-fuerte">
              {cumple.enDias === 1 ? "Mañana" : `Faltan ${cumple.enDias} días para`} su {cumple.esAnio ? `${cumple.numero / 12}.º cumpleaños` : `${cumple.numero}.º cumplemes`}
            </span>
          )}
        </section>

        <div className="flex flex-col gap-4">
          {sugerido && (
            <Link href={puedeEditar ? `/recuerdo/nuevo?tipo=hito&hito=${sugerido.id}` : "/hitos"} className="tarjeta flex items-center gap-3 p-4 transition hover:-translate-y-0.5">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-lavanda-suave text-lavanda-fuerte">
                <IconoEstrella fill="currentColor" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="t-h3 block text-[15px]">Próximo hito sugerido</span>
                <span className="t-small block">{sugerido.titulo} · {sugerido.desdeMes === sugerido.hastaMes ? `~${sugerido.desdeMes}` : `${sugerido.desdeMes}–${sugerido.hastaMes}`} meses</span>
              </span>
              <Etiqueta color="lavanda">{puedeEditar ? "Registrar" : "Ver"}</Etiqueta>
            </Link>
          )}
          <Link href="/crecimiento" className="tarjeta flex flex-1 flex-col p-4 transition hover:-translate-y-0.5">
            <span className="flex items-center justify-between gap-2">
              <span className="t-h3 text-[15px]">Crecimiento</span>
              {lectura && <Etiqueta color={lectura.dentro ? "salvia" : "mantequilla"}>{lectura.etiqueta}</Etiqueta>}
            </span>
            {ultima ? (
              <span className="mt-auto pt-3">
                <span className="t-h2 block">{ultima.pesoKg} kg</span>
                <span className="t-small">{ultima.tallaCm ? `${ultima.tallaCm} cm · ` : ""}{fechaCorta(ultima.fecha)}</span>
              </span>
            ) : (
              <span className="t-small mt-2">Registra su primera medida para ver su curva.</span>
            )}
          </Link>
        </div>
      </div>

      {/* Recuerdos */}
      <section aria-labelledby="recientes" className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 id="recientes" className="t-h2">Recuerdos recientes</h2>
          <Link href="/historia" className="t-small font-extrabold text-durazno-fuerte">Ver toda su historia →</Link>
        </div>
        {recientes.length ? (
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
            {recientes.map((r, i) => (
              <li key={r.id}><TarjetaRecuerdoCompacta r={r} indice={i} /></li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-tarjeta border-[1.5px] border-dashed border-borde px-6 py-10 text-center">
            <p className="t-h3">Aquí vivirán sus recuerdos</p>
            <p className="t-small max-w-[320px]">Empieza con una foto de hoy. En unos años vas a agradecer haberla guardado.</p>
            {puedeEditar && <BotonLink href="/recuerdo/nuevo" tamano="chico">Guardar el primero</BotonLink>}
          </div>
        )}
      </section>
    </div>
  );
}

export default function Inicio() {
  return (
    <Suspense fallback={<EsqueletoInicio />}>
      <Contenido />
    </Suspense>
  );
}
