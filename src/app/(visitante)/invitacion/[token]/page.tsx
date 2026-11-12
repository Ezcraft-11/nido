import type { Metadata } from "next";
import { Suspense } from "react";
import { aceptarInvitacion } from "@/acciones/familia";
import { BotonesSociales, Separador } from "@/components/auth/formularios";
import { Avatar, Esqueleto, Etiqueta, etiquetaRol } from "@/components/ui/basicos";
import { Boton, BotonLink } from "@/components/ui/boton";
import { Aviso } from "@/components/ui/campo";
import { MODO_DEMO } from "@/lib/config";
import { obtenerUsuario } from "@/lib/datos";
import { crearClienteServidor } from "@/lib/supabase/server";
import type { Rol } from "@/lib/tipos";

export const metadata: Metadata = { title: "Invitación" };

type Vista = { familia: string; invita: string; rol: Rol; email: string; expirada: boolean; aceptada: boolean };

async function leerInvitacion(token: string): Promise<Vista | null> {
  if (MODO_DEMO) {
    return { familia: "El nido de Valentina", invita: "Sofía Ramírez", rol: "lector", email: "tia.ana@ejemplo.com", expirada: false, aceptada: false };
  }
  if (!/^[0-9a-f-]{36}$/i.test(token)) return null;
  const supabase = await crearClienteServidor();
  const { data } = await supabase.rpc("ver_invitacion", { p_token: token });
  return (data?.[0] as Vista | undefined) ?? null;
}

async function Contenido({ params, searchParams }: PageProps<"/invitacion/[token]">) {
  const { token } = await params;
  const { error } = await searchParams;
  const [inv, usuario] = await Promise.all([leerInvitacion(token), obtenerUsuario()]);

  if (!inv || inv.expirada || inv.aceptada) {
    return (
      <div className="flex flex-col gap-4 pt-10 text-center">
        <h1 className="t-h1">Esta invitación ya no es válida</h1>
        <p className="text-[15px] text-tinta-2">
          {inv?.aceptada ? "Ya se usó." : inv?.expirada ? "Expiró." : "No la encontramos."} Pide a tu familia que te envíe una nueva.
        </p>
        <BotonLink href="/" variante="secundario" ancho className="mt-4">Ir al inicio</BotonLink>
      </div>
    );
  }

  const rol = etiquetaRol[inv.rol];
  const siguiente = `/invitacion/${token}`;

  return (
    <div className="flex flex-col gap-6">
      <div className="-mx-6 -mt-6 flex flex-col items-center gap-4 bg-salvia-suave px-6 pb-8 pt-12 text-center lg:mx-0 lg:mt-0 lg:rounded-tarjeta">
        <div className="flex items-center">
          <span className="rounded-full border-4 border-superficie"><Avatar nombre={inv.invita} tam={72} /></span>
          <span className="-ml-4 size-24 rounded-full border-4 border-superficie foto-3 shadow-tarjeta" />
        </div>
        <p className="t-small"><b className="text-tinta">{inv.invita}</b> te invitó a</p>
        <h1 className="t-h1">{inv.familia}</h1>
        <Etiqueta>Tu rol: {rol.texto} · {rol.descripcion.toLowerCase()}</Etiqueta>
      </div>

      {typeof error === "string" && <Aviso>{error}</Aviso>}

      {usuario ? (
        <form action={aceptarInvitacion} className="flex flex-col gap-3">
          <input type="hidden" name="token" value={token} />
          <p className="t-small text-center">Entraste como <b className="text-tinta">{usuario.email}</b>. La invitación es para <b className="text-tinta">{inv.email}</b>.</p>
          <Boton ancho type="submit">Unirme al nido</Boton>
        </form>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="t-small text-center">Entra o crea tu cuenta con <b className="text-tinta">{inv.email}</b> para aceptar</p>
          <BotonesSociales siguiente={siguiente} />
          <Separador>o</Separador>
          <BotonLink href={`/crear-cuenta?siguiente=${encodeURIComponent(siguiente)}`} ancho>Crear cuenta con correo</BotonLink>
          <BotonLink href={`/iniciar-sesion?siguiente=${encodeURIComponent(siguiente)}`} variante="texto" ancho>Ya tengo cuenta</BotonLink>
        </div>
      )}
      <p className="text-center text-xs font-bold text-salvia-fuerte">Solo verás lo que la familia comparta contigo</p>
    </div>
  );
}

export default function Invitacion(props: PageProps<"/invitacion/[token]">) {
  return (
    <div className="aparecer">
      <Suspense fallback={<Esqueleto className="h-[460px]" />}>
        <Contenido {...props} />
      </Suspense>
    </div>
  );
}
