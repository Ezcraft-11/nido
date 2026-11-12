import type { Metadata } from "next";
import { Suspense } from "react";
import { FormularioBorrarCuenta } from "@/components/app/formulario-borrar-cuenta";
import { Esqueleto } from "@/components/ui/basicos";
import { obtenerFamilia } from "@/lib/datos";

export const metadata: Metadata = { title: "Borrar mi cuenta" };

async function Contenido() {
  const { ctx, miembros } = await obtenerFamilia();
  const soloYo = miembros.length <= 1;
  return (
    <>
      <div className="rounded-tarjeta bg-durazno-suave p-5 text-[15px] leading-6 text-tinta">
        <p className="font-bold">Esto pasará al borrar la cuenta de {ctx.usuario.email}:</p>
        <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5 text-tinta-2">
          <li>Se borra tu cuenta, tu nombre y tu correo. Ya no podrás entrar.</li>
          {soloYo ? (
            <li>
              Eres la única persona en el nido de <b className="text-tinta">{ctx.bebe.nombre}</b>, así que también se borran{" "}
              <b className="text-tinta">todos sus recuerdos, fotos, hitos y medidas</b>.
            </li>
          ) : (
            <li>
              El nido de <b className="text-tinta">{ctx.bebe.nombre}</b> seguirá para tu familia, con los recuerdos que agregaste (sin tu
              nombre).{ctx.rol === "admin" && " Si eras la única persona administradora, otra persona de la familia tomará ese rol."}
            </li>
          )}
          <li>No se puede deshacer.</li>
        </ul>
      </div>
      {soloYo && (
        <p className="t-small">
          ¿Quieres conservar algunas fotos? Ábrelas en <b>Su historia</b> y guárdalas en tu teléfono o computadora antes de continuar.
        </p>
      )}
      <FormularioBorrarCuenta />
    </>
  );
}

export default function BorrarCuenta() {
  return (
    <div className="aparecer mx-auto flex max-w-[560px] flex-col gap-5">
      <h1 className="t-h1">Borrar mi cuenta</h1>
      <Suspense fallback={<Esqueleto className="h-[320px]" />}>
        <Contenido />
      </Suspense>
    </div>
  );
}
