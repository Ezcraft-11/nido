import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { cancelarInvitacion, quitarMiembro, salirDelNido } from "@/acciones/familia";
import { BotonConfirmar } from "@/components/app/boton-confirmar";
import { RolMiembro } from "@/components/app/rol-miembro";
import { FormularioInvitar } from "@/components/app/formulario-invitar";
import { Avatar, Esqueleto, Etiqueta, etiquetaRol } from "@/components/ui/basicos";
import { IconoEscudo } from "@/components/ui/iconos";
import { AvisosCorreo } from "@/components/app/avisos-correo";
import { obtenerFamilia, obtenerPreferenciaAvisos } from "@/lib/datos";
import { fechaCorta } from "@/lib/edad";
import type { Rol } from "@/lib/tipos";

export const metadata: Metadata = { title: "Familia" };

async function Contenido() {
  const [{ ctx, miembros, invitaciones }, avisosActivos] = await Promise.all([obtenerFamilia(), obtenerPreferenciaAvisos()]);
  const esAdmin = ctx.rol === "admin";
  const admins = miembros.filter((m) => m.rol === "admin").length;
  const soloYo = miembros.length <= 1;
  const unicoAdmin = esAdmin && admins < 2;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
      <div className="flex flex-col gap-5">
        <section aria-labelledby="miembros">
          <h2 id="miembros" className="t-cap mb-2.5">Miembros · {miembros.length}</h2>
          <ul className="tarjeta px-4 py-1.5 lg:px-5">
            {miembros.map((m, i) => (
              <li key={m.userId} className="flex min-h-16 items-center gap-3 border-b border-borde py-2.5 last:border-0">
                <Avatar nombre={m.nombre} indice={i} />
                <div className="min-w-0 flex-1">
                  <p className="t-h3 truncate text-[15px]">{m.nombre}{m.esTu && " (tú)"}</p>
                  <p className="t-small truncate">{m.parentesco ?? "Familia"}</p>
                </div>
                {esAdmin && !m.esTu ? (
                  <div className="flex shrink-0 items-center gap-3">
                    <RolMiembro userId={m.userId} nombre={m.nombre} rol={m.rol} bloqueado={m.rol === "admin" && admins < 2} />
                    <BotonConfirmar
                      accion={quitarMiembro}
                      campos={{ user_id: m.userId }}
                      texto="Quitar"
                      pendiente="…"
                      pregunta={`¿Quitar a ${m.nombre} del nido? Ya no podrá ver los recuerdos. Lo que agregó se queda.`}
                      className="text-[13px] font-extrabold text-durazno-fuerte hover:underline"
                    />
                  </div>
                ) : (
                  <Etiqueta color={etiquetaRol[m.rol].color}>{etiquetaRol[m.rol].texto}</Etiqueta>
                )}
              </li>
            ))}
            {invitaciones.map((inv) => (
              <li key={inv.id} className="flex min-h-16 items-center gap-3 border-b border-borde py-2.5 last:border-0">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-hundido font-extrabold text-tinta-3">?</span>
                <div className="min-w-0 flex-1">
                  <p className="t-h3 truncate text-[15px]">{inv.email}</p>
                  <p className="t-small truncate">Invitación pendiente · vence el {fechaCorta(inv.expira)}</p>
                </div>
                <form action={cancelarInvitacion}>
                  <input type="hidden" name="id" value={inv.id} />
                  <button className="text-[13px] font-extrabold text-durazno-fuerte hover:underline">Cancelar</button>
                </form>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="bebes">
          <h2 id="bebes" className="t-cap mb-2.5">Bebés · {ctx.bebes.length}</h2>
          <ul className="tarjeta px-4 py-1.5 lg:px-5">
            {ctx.bebes.map((b, i) => (
              <li key={b.id} className="flex min-h-16 items-center gap-3 border-b border-borde py-2.5 last:border-0">
                <Avatar nombre={b.nombre} indice={i + 2} />
                <p className="t-h3 min-w-0 flex-1 truncate text-[15px]">
                  {b.nombre}
                  {b.id === ctx.bebe.id && ctx.bebes.length > 1 && <span className="t-small font-normal"> · viendo ahora</span>}
                </p>
                {ctx.rol !== "lector" && (
                  <Link href={`/bebe/${b.id}/editar`} className="text-[13px] font-extrabold text-durazno-fuerte hover:underline">Editar</Link>
                )}
              </li>
            ))}
          </ul>
          {ctx.rol !== "lector" && (
            <Link href="/bebe/nuevo" className="mt-2.5 inline-block text-sm font-extrabold text-durazno-fuerte hover:underline">+ Agregar otro bebé</Link>
          )}
        </section>

        {esAdmin ? (
          <section className="tarjeta p-5 lg:p-6" aria-labelledby="invitar">
            <h2 id="invitar" className="t-h2 mb-4">Invitar a alguien</h2>
            <FormularioInvitar />
          </section>
        ) : (
          <p className="t-small">Solo quien administra el nido puede invitar a más personas.</p>
        )}
      </div>

      <aside className="flex flex-col gap-4">
        <AvisosCorreo activos={avisosActivos} />
        <section className="tarjeta p-5">
          <h2 className="t-cap">Tu cuenta</h2>
          <p className="t-small mt-2 truncate">{ctx.usuario.email}</p>
          {soloYo ? null : unicoAdmin ? (
            <p className="t-small mt-3">Para salir del nido, primero haz Admin a otra persona.</p>
          ) : (
            <div className="mt-3">
              <BotonConfirmar
                accion={salirDelNido}
                texto="Salir de este nido"
                pendiente="Saliendo…"
                pregunta="¿Salir del nido? Dejarás de ver sus recuerdos hasta que te vuelvan a invitar."
                className="text-[13px] font-extrabold text-tinta-2 hover:underline"
              />
            </div>
          )}
          <Link href="/cuenta/borrar" className="mt-3 inline-block text-[13px] font-extrabold text-durazno-fuerte hover:underline">
            Borrar mi cuenta
          </Link>
        </section>
        <section className="flex items-start gap-3 rounded-tarjeta bg-salvia-suave p-5">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-superficie text-salvia-fuerte"><IconoEscudo /></span>
          <div>
            <p className="t-h3 text-[15px]">Solo tu familia ve esto</p>
            <p className="t-small mt-1">Sin perfiles públicos ni buscadores. Las fotos se guardan en un espacio privado y se muestran con enlaces que caducan en una hora.</p>
          </div>
        </section>
        <section className="tarjeta p-5">
          <h2 className="t-cap">Qué puede hacer cada rol</h2>
          <ul className="mt-3.5 flex flex-col gap-3">
            {(Object.keys(etiquetaRol) as Rol[]).map((r) => (
              <li key={r} className="flex items-center gap-3">
                <Etiqueta color={etiquetaRol[r].color} className="w-[76px] justify-center">{etiquetaRol[r].texto}</Etiqueta>
                <span className="t-small flex-1">{etiquetaRol[r].descripcion}</span>
              </li>
            ))}
          </ul>
        </section>
      </aside>
    </div>
  );
}

export default function Familia() {
  return (
    <div className="aparecer flex flex-col gap-5">
      <header>
        <h1 className="t-h1 lg:text-[32px] lg:leading-[38px]">Tu nido familiar</h1>
        <p className="mt-1 text-[15px] text-tinta-2">Tú decides quién entra y qué puede hacer cada persona.</p>
      </header>
      <Suspense fallback={<Esqueleto className="h-[360px]" />}>
        <Contenido />
      </Suspense>
    </div>
  );
}
