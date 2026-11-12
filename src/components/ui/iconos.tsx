import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { tam?: number };

function Base({ tam = 20, children, ...p }: P) {
  return (
    <svg
      width={tam}
      height={tam}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...p}
    >
      {children}
    </svg>
  );
}

export const IconoInicio = (p: P) => (
  <Base {...p}><path d="M4 11 12 4l8 7v8a2 2 0 0 1-2 2h-3v-6H9v6H6a2 2 0 0 1-2-2v-8Z" /></Base>
);
export const IconoHistoria = (p: P) => (
  <Base {...p}><path d="M6 4v16M6 7h10M6 13h12M6 19h7" /></Base>
);
export const IconoEstrella = (p: P) => (
  <Base {...p}><path d="M12 3l2.4 5.5L20 9l-4.2 3.8L17 19l-5-3-5 3 1.2-6.2L4 9l5.6-.5L12 3Z" /></Base>
);
export const IconoCrecimiento = (p: P) => (
  <Base {...p}><path d="M4 20 9 12l4 5 3-4 4 7" /></Base>
);
export const IconoFamilia = (p: P) => (
  <Base {...p}>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2 .7 3 2.8 3 6" />
  </Base>
);
export const IconoMas = (p: P) => <Base {...p}><path d="M12 5v14M5 12h14" /></Base>;
export const IconoCerrar = (p: P) => <Base {...p}><path d="M6 6l12 12M18 6 6 18" /></Base>;
export const IconoAtras = (p: P) => <Base {...p}><path d="m15 18-6-6 6-6" /></Base>;
export const IconoCampana = (p: P) => (
  <Base {...p}><path d="M6 9a6 6 0 0 1 12 0v4l2 3H4l2-3V9ZM10 19a2 2 0 0 0 4 0" /></Base>
);
export const IconoCandado = (p: P) => (
  <Base {...p}><rect x="5" y="11" width="14" height="10" rx="3" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></Base>
);
export const IconoEscudo = (p: P) => (
  <Base {...p}><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z" /><path d="m9 12 2 2 4-4" /></Base>
);
export const IconoCamara = (p: P) => (
  <Base {...p}><path d="M4 8h3l2-3h6l2 3h3v11H4V8Z" /><circle cx="12" cy="13" r="3.5" /></Base>
);
export const IconoNota = (p: P) => (
  <Base {...p}><path d="M6 4h9l3 3v13H6V4Z" /><path d="M9 11h6M9 15h4" /></Base>
);
export const IconoInfo = (p: P) => (
  <Base {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></Base>
);
export const IconoCorreo = (p: P) => (
  <Base {...p}><rect x="3" y="5" width="18" height="14" rx="4" /><path d="m4 7 8 6 8-6" /></Base>
);
export const IconoCheck = (p: P) => <Base {...p}><path d="m5 12 5 5 9-10" /></Base>;
export const IconoSalir = (p: P) => (
  <Base {...p}><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H4" /></Base>
);
export const IconoCopiar = (p: P) => (
  <Base {...p}><rect x="8" y="8" width="12" height="12" rx="3" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></Base>
);

export function IconoGoogle({ tam = 20 }: { tam?: number }) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.6a4.8 4.8 0 0 1-2.1 3.1v2.6h3.4c2-1.8 3.1-4.5 3.1-7.6Z" />
      <path fill="#34A853" d="M12 22c2.8 0 5.2-.9 6.9-2.5l-3.4-2.6c-.9.6-2.1 1-3.5 1-2.7 0-5-1.8-5.8-4.3H2.7v2.7A10 10 0 0 0 12 22Z" />
      <path fill="#FBBC05" d="M6.2 13.6a6 6 0 0 1 0-3.8V7.1H2.7a10 10 0 0 0 0 9.2l3.5-2.7Z" />
      <path fill="#EA4335" d="M12 6c1.5 0 2.9.5 4 1.5l3-3A10 10 0 0 0 2.7 7.1l3.5 2.7C7 7.8 9.3 6 12 6Z" />
    </svg>
  );
}

export function IconoApple({ tam = 20 }: { tam?: number }) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M16.4 12.6c0-2.4 2-3.5 2-3.6-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.2-2.8.8-3.5.8s-1.9-.8-3-.8C7 7.3 5.6 8.2 4.8 9.5c-1.7 2.9-.4 7.2 1.2 9.6.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8s1.9.8 3.1.8c1.3 0 2.1-1.2 2.9-2.4.9-1.3 1.3-2.6 1.3-2.7-.1 0-2.9-1.1-3-4.1ZM14.1 5.4c.6-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.4-.6.7-1.1 1.8-1 2.9 1.1.1 2.1-.6 2.8-1.3Z" />
    </svg>
  );
}

/** Marca de Nido: nido + cabecita. */
export function Logo({ tam = 44, conTexto = true }: { tam?: number; conTexto?: boolean }) {
  return (
    <span className="inline-flex items-center gap-3">
      <span
        className="grid place-items-center bg-durazno-fuerte text-sobre-acento"
        style={{ width: tam, height: tam, borderRadius: tam * 0.34 }}
      >
        <svg width={tam * 0.55} height={tam * 0.55} viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <path d="M6 22c0 8 6.3 12 14 12s14-4 14-12" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="20" cy="15" r="7" fill="currentColor" />
        </svg>
      </span>
      {conTexto && <span className="t-h2">nido</span>}
    </span>
  );
}
