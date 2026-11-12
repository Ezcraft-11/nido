import { elegirBebe } from "@/acciones/bebes";

/** Píldoras para cambiar de bebé cuando el nido tiene más de uno. */
export function CambiarBebe({ bebes, activo, className = "" }: { bebes: { id: string; nombre: string }[]; activo: string; className?: string }) {
  if (bebes.length < 2) return null;
  return (
    <nav aria-label="Cambiar de bebé" className={`flex flex-wrap gap-2 ${className}`}>
      {bebes.map((b) =>
        b.id === activo ? (
          <span key={b.id} aria-current="true" className="inline-flex h-8 items-center rounded-full bg-durazno-fuerte px-3.5 text-[13px] font-extrabold text-sobre-acento">
            {b.nombre}
          </span>
        ) : (
          <form key={b.id} action={elegirBebe}>
            <input type="hidden" name="id" value={b.id} />
            <button className="inline-flex h-8 items-center rounded-full border-[1.5px] border-borde bg-superficie px-3.5 text-[13px] font-extrabold text-tinta-2 hover:bg-hundido">
              {b.nombre}
            </button>
          </form>
        ),
      )}
    </nav>
  );
}
