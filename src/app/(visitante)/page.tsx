import { BotonLink } from "@/components/ui/boton";

function Ilustracion() {
  return (
    <svg width="200" height="200" viewBox="0 0 200 200" fill="none" aria-hidden="true">
      <circle cx="150" cy="48" r="16" className="fill-mantequilla" />
      <path d="M30 130c0 30 32 46 70 46s70-16 70-46" className="stroke-salvia" strokeWidth="10" strokeLinecap="round" />
      <path d="M44 128c10-4 22 4 32 0s20-6 30-2 22 4 32 0 20-4 26 2" className="stroke-durazno" strokeWidth="6" strokeLinecap="round" />
      <circle cx="100" cy="98" r="28" className="fill-durazno-suave" />
      <circle cx="91" cy="96" r="3" className="fill-tinta" />
      <circle cx="109" cy="96" r="3" className="fill-tinta" />
      <path d="M93 107c4 4 10 4 14 0" className="stroke-tinta" strokeWidth="3" strokeLinecap="round" />
      <path d="M100 70c0-8 6-12 10-10" className="stroke-durazno-fuerte" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export default function Bienvenida() {
  return (
    <div className="aparecer flex flex-1 flex-col">
      <div className="relative mx-auto mt-4 grid size-[300px] place-items-center lg:hidden">
        <div className="absolute -inset-x-16 -inset-y-6 rounded-full bg-durazno-suave" />
        <div className="relative grid size-[280px] place-items-center rounded-full bg-superficie shadow-tarjeta">
          <Ilustracion />
        </div>
      </div>

      <div className="mt-10 flex flex-col items-center gap-3 text-center lg:mt-0 lg:items-start lg:text-left">
        <span className="t-cap text-durazno-fuerte">nido</span>
        <h1 className="t-h1 text-[32px] leading-[38px]">Cada pequeño momento, guardado con cariño</h1>
        <p className="max-w-[320px] text-[15px] leading-[22px] text-tinta-2 lg:max-w-none">
          Recuerdos, hitos y crecimiento de tu bebé en un espacio privado solo para tu familia.
        </p>
      </div>

      <div className="mt-auto flex flex-col gap-3 pt-10 lg:mt-10">
        <BotonLink href="/crear-cuenta" ancho>Crear cuenta</BotonLink>
        <BotonLink href="/iniciar-sesion" variante="secundario" ancho>Ya tengo cuenta</BotonLink>
      </div>
    </div>
  );
}
