import type { Contexto, HitoCatalogo, HitoLogrado, Invitacion, Medida, Miembro, Recuerdo } from "./tipos";

/** Datos de ejemplo para el modo demo (sin Supabase configurado). */
export const DEMO_CONTEXTO: Contexto = {
  usuario: { id: "demo-sofia", nombre: "Sofía", email: "sofia@ejemplo.com" },
  familiaId: "demo-familia",
  familiaNombre: "El nido de Valentina",
  rol: "admin",
  bebe: {
    id: "demo-bebe",
    familiaId: "demo-familia",
    nombre: "Valentina",
    fechaNacimiento: "2026-06-08",
    sexo: "f",
    pesoNacerKg: 3.2,
    tallaNacerCm: 49,
    fotoUrl: null,
  },
  bebes: [{ id: "demo-bebe", nombre: "Valentina" }],
};

export const DEMO_RECUERDOS: Recuerdo[] = [
  { id: "r1", tipo: "hito", titulo: "¡Se dio la vuelta!", texto: "Boca abajo a boca arriba en la alfombra de la sala. ¡Papá lo grabó!", fecha: "2026-11-10", autor: "Mario", fotos: [] },
  { id: "r2", tipo: "momento", titulo: "¡5 meses, Valentina!", texto: null, fecha: "2026-11-08", autor: "Sofía", fotos: [], cumplemes: 5 },
  { id: "r3", tipo: "nota", titulo: "Descubrió sus pies", texto: "Se pasó toda la tarde intentando llevárselos a la boca.", fecha: "2026-11-06", autor: "Sofía", fotos: [] },
  { id: "r4", tipo: "medida", titulo: "Control pediátrico", texto: "6.9 kg · 63 cm. Todo en orden.", fecha: "2026-11-03", autor: "Sofía", fotos: [] },
  { id: "r5", tipo: "momento", titulo: "Primer baño en tina", texto: "Le encantó chapotear.", fecha: "2026-10-28", autor: "Abuela Lupe", fotos: [] },
  { id: "r6", tipo: "momento", titulo: "¡4 meses!", texto: null, fecha: "2026-10-08", autor: "Sofía", fotos: [], cumplemes: 4 },
  { id: "r7", tipo: "hito", titulo: "Primera carcajada", texto: "Con las cosquillas de su abuelo.", fecha: "2026-09-15", autor: "Mario", fotos: [] },
  { id: "r8", tipo: "hito", titulo: "Primera sonrisa", texto: null, fecha: "2026-07-12", autor: "Sofía", fotos: [] },
];

export const DEMO_MEDIDAS: Medida[] = [
  { id: "m0", fecha: "2026-06-08", pesoKg: 3.2, tallaCm: 49 },
  { id: "m1", fecha: "2026-07-08", pesoKg: 4.1, tallaCm: 53 },
  { id: "m2", fecha: "2026-08-08", pesoKg: 5.0, tallaCm: 56.5 },
  { id: "m3", fecha: "2026-09-08", pesoKg: 5.8, tallaCm: 59 },
  { id: "m4", fecha: "2026-10-06", pesoKg: 6.3, tallaCm: 61 },
  { id: "m5", fecha: "2026-11-03", pesoKg: 6.9, tallaCm: 63 },
];

export const DEMO_CATALOGO: HitoCatalogo[] = [
  { id: "primera-sonrisa", titulo: "Primera sonrisa", categoria: "social", desdeMes: 1, hastaMes: 2 },
  { id: "sostener-cabeza", titulo: "Sostener la cabeza", categoria: "motriz", desdeMes: 2, hastaMes: 4 },
  { id: "primera-carcajada", titulo: "Primera carcajada", categoria: "social", desdeMes: 3, hastaMes: 4 },
  { id: "tomar-objetos", titulo: "Tomar objetos", categoria: "motriz", desdeMes: 3, hastaMes: 5 },
  { id: "darse-vuelta", titulo: "Darse la vuelta", categoria: "motriz", desdeMes: 4, hastaMes: 6 },
  { id: "balbucear", titulo: "Balbucear sílabas", categoria: "lenguaje", desdeMes: 5, hastaMes: 7 },
  { id: "sentarse-apoyo", titulo: "Sentarse con apoyo", categoria: "motriz", desdeMes: 5, hastaMes: 7 },
  { id: "primera-papilla", titulo: "Primera papilla", categoria: "alimentacion", desdeMes: 6, hastaMes: 6 },
  { id: "reconoce-nombre", titulo: "Reconoce su nombre", categoria: "lenguaje", desdeMes: 6, hastaMes: 9 },
  { id: "primer-diente", titulo: "Primer diente", categoria: "alimentacion", desdeMes: 6, hastaMes: 10 },
  { id: "sentarse-solo", titulo: "Sentarse sin apoyo", categoria: "motriz", desdeMes: 6, hastaMes: 9 },
  { id: "gatear", titulo: "Gatear", categoria: "motriz", desdeMes: 7, hastaMes: 10 },
  { id: "decir-adios", titulo: "Decir adiós con la mano", categoria: "social", desdeMes: 8, hastaMes: 12 },
  { id: "ponerse-de-pie", titulo: "Ponerse de pie con apoyo", categoria: "motriz", desdeMes: 8, hastaMes: 11 },
  { id: "primera-palabra", titulo: "Primera palabra", categoria: "lenguaje", desdeMes: 10, hastaMes: 14 },
  { id: "comer-solo", titulo: "Comer con sus manos", categoria: "alimentacion", desdeMes: 8, hastaMes: 12 },
  { id: "primeros-pasos", titulo: "Primeros pasos", categoria: "motriz", desdeMes: 9, hastaMes: 15 },
];

export const DEMO_LOGRADOS: HitoLogrado[] = [
  { hitoId: "primera-sonrisa", titulo: "Primera sonrisa", fecha: "2026-07-12", fotoUrl: null },
  { hitoId: "sostener-cabeza", titulo: "Sostener la cabeza", fecha: "2026-08-20", fotoUrl: null },
  { hitoId: "primera-carcajada", titulo: "Primera carcajada", fecha: "2026-09-15", fotoUrl: null },
  { hitoId: "tomar-objetos", titulo: "Tomar objetos", fecha: "2026-10-02", fotoUrl: null },
  { hitoId: "darse-vuelta", titulo: "Darse la vuelta", fecha: "2026-11-10", fotoUrl: null },
];

export const DEMO_MIEMBROS: Miembro[] = [
  { userId: "demo-sofia", nombre: "Sofía Ramírez", email: "sofia@ejemplo.com", parentesco: "Mamá", rol: "admin", esTu: true },
  { userId: "demo-mario", nombre: "Mario Hernández", email: "mario@ejemplo.com", parentesco: "Papá", rol: "editor", esTu: false },
  { userId: "demo-lupe", nombre: "Guadalupe Tapia", email: "lupe@ejemplo.com", parentesco: "Abuela", rol: "lector", esTu: false },
];

export const DEMO_INVITACIONES: Invitacion[] = [
  { id: "i1", email: "tia.ana@ejemplo.com", rol: "lector", parentesco: "Tía", expira: "2026-11-17" },
];
