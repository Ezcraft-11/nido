import type { Metadata } from "next";
import { Suspense } from "react";
import { FormularioBaja } from "@/components/app/avisos-correo";
import { Esqueleto } from "@/components/ui/basicos";

export const metadata: Metadata = { title: "Avisos por correo", robots: { index: false } };

async function Contenido({ searchParams }: { searchParams: PageProps<"/avisos/baja">["searchParams"] }) {
  const { t } = await searchParams;
  return <FormularioBaja token={typeof t === "string" ? t : ""} />;
}

export default function Baja({ searchParams }: PageProps<"/avisos/baja">) {
  return (
    <div className="flex flex-1 flex-col justify-center py-10">
      <Suspense fallback={<Esqueleto className="h-48" />}>
        <Contenido searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
