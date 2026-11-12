import type { Metadata } from "next";
import { BotonLink } from "@/components/ui/boton";

export const metadata: Metadata = { title: "Cuenta borrada", robots: { index: false } };

export default function CuentaBorrada() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 py-10 text-center">
      <h1 className="t-h1">Tu cuenta se borró</h1>
      <p className="text-[15px] text-tinta-2">Gracias por haber guardado aquí sus primeros momentos. Si algún día vuelves, aquí estaremos.</p>
      <BotonLink href="/" variante="secundario">Ir al inicio</BotonLink>
    </div>
  );
}
