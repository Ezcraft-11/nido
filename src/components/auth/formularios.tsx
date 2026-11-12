"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  crearCuenta,
  entrarCon,
  iniciarSesion,
  nuevaContrasena,
  recuperarContrasena,
  type EstadoForm,
} from "@/acciones/auth";
import { Boton } from "@/components/ui/boton";
import { Aviso, Campo } from "@/components/ui/campo";
import { IconoApple, IconoCheck, IconoCorreo, IconoGoogle } from "@/components/ui/iconos";
import { Progreso } from "@/components/ui/basicos";
import { PROVEEDORES_OAUTH } from "@/lib/config";

type ConSiguiente = { siguiente?: string };

export function BotonesSociales({
  textoPrefijo = "Continuar con",
  compacto = false,
  siguiente = "",
  error,
}: ConSiguiente & { textoPrefijo?: string; compacto?: boolean; error?: string }) {
  const errorOAuth = error === "oauth";
  if (!PROVEEDORES_OAUTH.length) return null;
  return (
    <div className="flex flex-col gap-3">
      {errorOAuth && <Aviso>No pudimos conectar con ese proveedor. Intenta de nuevo o usa tu correo.</Aviso>}
      <div className={compacto && PROVEEDORES_OAUTH.length > 1 ? "grid grid-cols-2 gap-3" : "flex flex-col gap-3"}>
        {PROVEEDORES_OAUTH.map((p) => (
          <form key={p} action={entrarCon}>
            <input type="hidden" name="proveedor" value={p} />
            <input type="hidden" name="siguiente" value={siguiente} />
            <Boton variante="secundario" ancho type="submit">
              {p === "google" ? <IconoGoogle /> : <IconoApple />}
              {compacto && PROVEEDORES_OAUTH.length > 1 ? (p === "google" ? "Google" : "Apple") : `${textoPrefijo} ${p === "google" ? "Google" : "Apple"}`}
            </Boton>
          </form>
        ))}
      </div>
    </div>
  );
}

export function Separador({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 text-[13px] text-tinta-3 before:h-px before:flex-1 before:bg-borde after:h-px after:flex-1 after:bg-borde">
      {children}
    </div>
  );
}

export function FormularioEntrar({ siguiente = "", error }: ConSiguiente & { error?: string }) {
  const [estado, accion, pendiente] = useActionState<EstadoForm, FormData>(iniciarSesion, null);
  return (
    <form action={accion} className="flex flex-col gap-4">
      <input type="hidden" name="siguiente" value={siguiente} />
      {error === "enlace" && <Aviso>El enlace expiró o ya se usó. Inicia sesión o pide uno nuevo.</Aviso>}
      <Campo etiqueta="Correo electrónico" name="email" type="email" autoComplete="email" required placeholder="tu@correo.com" />
      <Campo etiqueta="Contraseña" name="password" type="password" autoComplete="current-password" required />
      <Link href="/recuperar" className="self-end text-[13px] font-bold text-durazno-fuerte hover:underline">
        ¿Olvidaste tu contraseña?
      </Link>
      {estado?.error && <Aviso>{estado.error}</Aviso>}
      <Boton ancho type="submit" disabled={pendiente} className="mt-2">
        {pendiente ? "Entrando…" : "Entrar"}
      </Boton>
      <p className="t-small text-center">
        ¿Aún no tienes cuenta?{" "}
        <Link href={siguiente ? `/crear-cuenta?siguiente=${encodeURIComponent(siguiente)}` : "/crear-cuenta"} className="font-extrabold text-durazno-fuerte">
          Crea tu nido familiar
        </Link>
      </p>
    </form>
  );
}

function fuerza(p: string) {
  let n = 0;
  if (p.length >= 8) n++;
  if (p.length >= 12) n++;
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) n++;
  if (/\d/.test(p)) n++;
  if (/[^A-Za-z0-9]/.test(p)) n++;
  return n;
}

export function FormularioCuenta({ siguiente = "" }: ConSiguiente) {
  const [estado, accion, pendiente] = useActionState<EstadoForm, FormData>(crearCuenta, null);
  const [clave, setClave] = useState("");
  const f = fuerza(clave);
  const nivel = clave.length < 8 ? { t: "Muy corta", c: "bg-durazno" } : f <= 2 ? { t: "Aceptable", c: "bg-mantequilla" } : { t: "Segura", c: "bg-salvia" };

  if (estado?.exito) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="grid size-20 place-items-center rounded-full bg-durazno-suave text-durazno-fuerte">
          <IconoCorreo tam={36} />
        </span>
        <h2 className="t-h2">Revisa tu correo</h2>
        <p className="text-[15px] text-tinta-2">{estado.exito}</p>
      </div>
    );
  }

  return (
    <form action={accion} className="flex flex-col gap-4">
      <input type="hidden" name="siguiente" value={siguiente} />
      <Campo etiqueta="Tu nombre" name="nombre" autoComplete="name" required placeholder="Sofía Ramírez" />
      <Campo etiqueta="Correo electrónico" name="email" type="email" autoComplete="email" required placeholder="tu@correo.com" />
      <div className="flex flex-col gap-2">
        <Campo
          etiqueta="Contraseña"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={clave}
          onChange={(e) => setClave(e.target.value)}
        />
        {clave && (
          <div className="flex items-center gap-2">
            <div className="flex-1"><Progreso valor={Math.min(1, (clave.length < 8 ? 1 : f + 1) / 5)} color={nivel.c} /></div>
            <span className="t-small font-bold">{nivel.t}</span>
          </div>
        )}
      </div>
      <label className="flex items-start gap-3 text-[13px] text-tinta-2">
        <input type="checkbox" name="acepto" value="si" required className="peer sr-only" />
        <span className="mt-0.5 grid size-[22px] shrink-0 place-items-center rounded-[7px] border-[1.5px] border-borde bg-superficie text-transparent peer-checked:border-durazno-fuerte peer-checked:bg-durazno-fuerte peer-checked:text-sobre-acento peer-focus-visible:ring-4 peer-focus-visible:ring-durazno-suave">
          <IconoCheck tam={14} strokeWidth={3} />
        </span>
        <span>
          Acepto los{" "}
          <Link href="/terminos" target="_blank" className="font-bold text-tinta underline underline-offset-2">Términos</Link> y el{" "}
          <Link href="/privacidad" target="_blank" className="font-bold text-tinta underline underline-offset-2">Aviso de privacidad</Link>, y
          doy mi consentimiento para guardar los datos de mi bebé. Sus fotos nunca se usan para publicidad.
        </span>
      </label>
      {estado?.error && <Aviso>{estado.error}</Aviso>}
      <Boton ancho type="submit" disabled={pendiente} className="mt-2">
        {pendiente ? "Creando cuenta…" : "Crear cuenta"}
      </Boton>
      <p className="t-small text-center">
        ¿Ya tienes cuenta?{" "}
        <Link href={siguiente ? `/iniciar-sesion?siguiente=${encodeURIComponent(siguiente)}` : "/iniciar-sesion"} className="font-extrabold text-durazno-fuerte">
          Inicia sesión
        </Link>
      </p>
    </form>
  );
}

export function FormularioRecuperar() {
  const [estado, accion, pendiente] = useActionState<EstadoForm, FormData>(recuperarContrasena, null);

  if (estado?.exito) {
    return (
      <div className="flex flex-col gap-6">
        <span className="mx-auto grid size-24 place-items-center rounded-full bg-durazno-suave text-durazno-fuerte">
          <IconoCorreo tam={44} />
        </span>
        <div className="text-center">
          <h1 className="t-h1">Revisa tu correo</h1>
          <p className="mt-2 text-[15px] text-tinta-2">
            Si existe una cuenta con <b className="text-tinta">{estado.exito}</b>, te enviamos un enlace para crear una nueva contraseña. Caduca en una hora.
          </p>
        </div>
        <div className="rounded-tarjeta bg-hundido p-4">
          <p className="t-h3 text-[15px]">¿No te llegó?</p>
          <ul className="t-small mt-2 list-disc pl-5">
            <li>Revisa la carpeta de spam o promociones</li>
            <li>Verifica que el correo esté bien escrito</li>
          </ul>
        </div>
        <Link href="/iniciar-sesion" className="t-small text-center font-extrabold text-durazno-fuerte">
          Volver a iniciar sesión
        </Link>
      </div>
    );
  }

  return (
    <form action={accion} className="flex flex-col gap-4">
      <Campo etiqueta="Correo electrónico" name="email" type="email" autoComplete="email" required placeholder="tu@correo.com" />
      {estado?.error && <Aviso>{estado.error}</Aviso>}
      <Boton ancho type="submit" disabled={pendiente} className="mt-2">
        {pendiente ? "Enviando…" : "Enviar enlace"}
      </Boton>
    </form>
  );
}

export function FormularioNuevaContrasena() {
  const [estado, accion, pendiente] = useActionState<EstadoForm, FormData>(nuevaContrasena, null);
  return (
    <form action={accion} className="flex flex-col gap-4">
      <Campo etiqueta="Nueva contraseña" name="password" type="password" autoComplete="new-password" minLength={8} required />
      <Campo etiqueta="Confírmala" name="confirmar" type="password" autoComplete="new-password" minLength={8} required />
      {estado?.error && <Aviso>{estado.error}</Aviso>}
      <Boton ancho type="submit" disabled={pendiente} className="mt-2">
        {pendiente ? "Guardando…" : "Guardar y entrar"}
      </Boton>
    </form>
  );
}
