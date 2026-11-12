import { ZONA_HORARIA } from "./config";

/** Fecha de hoy (YYYY-MM-DD) en la zona horaria de la familia. */
export function hoyISO(ahora: Date = new Date(), zona = ZONA_HORARIA): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: zona }).format(ahora);
}

function partes(iso: string) {
  const [a, m, d] = iso.split("-").map(Number);
  return { a, m, d };
}

function aUTC(iso: string) {
  const { a, m, d } = partes(iso);
  return Date.UTC(a, m - 1, d);
}

function diasDelMes(a: number, m: number) {
  return new Date(Date.UTC(a, m, 0)).getUTCDate();
}

/** Suma meses a una fecha; si el día no existe (p. ej. 31 de feb.) usa el último del mes. */
export function sumarMeses(iso: string, meses: number): string {
  const { a, m, d } = partes(iso);
  const total = a * 12 + (m - 1) + meses;
  const na = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  const nd = Math.min(d, diasDelMes(na, nm));
  return `${na}-${String(nm).padStart(2, "0")}-${String(nd).padStart(2, "0")}`;
}

export function diasEntre(desde: string, hasta: string) {
  return Math.round((aUTC(hasta) - aUTC(desde)) / 86_400_000);
}

export type Edad = { meses: number; dias: number; totalDias: number };

/** Edad exacta en meses cumplidos + días desde el último cumplemes. */
export function edadExacta(nacimiento: string, hoy: string): Edad {
  const n = partes(nacimiento);
  const h = partes(hoy);
  let meses = (h.a - n.a) * 12 + (h.m - n.m);
  if (sumarMeses(nacimiento, meses) > hoy) meses -= 1;
  meses = Math.max(0, meses);
  const ancla = sumarMeses(nacimiento, meses);
  return { meses, dias: Math.max(0, diasEntre(ancla, hoy)), totalDias: Math.max(0, diasEntre(nacimiento, hoy)) };
}

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

/** "5 meses y 3 días", "1 año y 2 meses", "12 días". */
export function textoEdad({ meses, dias }: Edad): string {
  if (meses >= 12) {
    const anios = Math.floor(meses / 12);
    const resto = meses % 12;
    return resto ? `${plural(anios, "año", "años")} y ${plural(resto, "mes", "meses")}` : plural(anios, "año", "años");
  }
  if (meses === 0) return plural(dias, "día", "días");
  return dias ? `${plural(meses, "mes", "meses")} y ${plural(dias, "día", "días")}` : plural(meses, "mes", "meses");
}

export type Cumplemes = {
  /** Número de mes que se cumple (1, 2, … 12 = primer año). */
  numero: number;
  fecha: string;
  enDias: number;
  esHoy: boolean;
  esAnio: boolean;
};

export function proximoCumplemes(nacimiento: string, hoy: string): Cumplemes {
  const { meses, dias } = edadExacta(nacimiento, hoy);
  if (dias === 0 && meses > 0) {
    return { numero: meses, fecha: hoy, enDias: 0, esHoy: true, esAnio: meses % 12 === 0 };
  }
  const numero = meses + 1;
  const fecha = sumarMeses(nacimiento, numero);
  return { numero, fecha, enDias: diasEntre(hoy, fecha), esHoy: false, esAnio: numero % 12 === 0 };
}

/** Texto amable para el aviso de cumplemes. */
export function textoCumplemes(c: Cumplemes, nombre: string): string | null {
  const que = c.esAnio ? plural(c.numero / 12, "año", "años") : plural(c.numero, "mes", "meses");
  if (c.esHoy) return `¡Hoy ${nombre} cumple ${que}!`;
  if (c.enDias === 1) return `¡Mañana ${nombre} cumple ${que}!`;
  if (c.enDias <= 3) return `En ${c.enDias} días ${nombre} cumple ${que}`;
  return null;
}

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const MESES_LARGOS = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

/** "8 nov" */
export function fechaCorta(iso: string) {
  const { m, d } = partes(iso);
  return `${d} ${MESES[m - 1]}`;
}

/** "8 de junio de 2026" */
export function fechaLarga(iso: string) {
  const { a, m, d } = partes(iso);
  return `${d} de ${MESES_LARGOS[m - 1]} de ${a}`;
}

/** "Noviembre 2026" */
export function mesAnio(iso: string) {
  const { a, m } = partes(iso);
  return `${MESES_LARGOS[m - 1][0].toUpperCase()}${MESES_LARGOS[m - 1].slice(1)} ${a}`;
}

/** "Martes, 11 de noviembre" */
export function fechaDelDia(iso: string) {
  const { a, m, d } = partes(iso);
  const dia = new Intl.DateTimeFormat("es-MX", { weekday: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(a, m - 1, d)),
  );
  return `${dia[0].toUpperCase()}${dia.slice(1)}, ${d} de ${MESES_LARGOS[m - 1]}`;
}

/** Saludo según la hora local de la familia. */
export function saludo(ahora: Date = new Date(), zona = ZONA_HORARIA) {
  const hora = Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: zona }).format(ahora));
  if (hora < 12) return "Buenos días";
  if (hora < 19) return "Buenas tardes";
  return "Buenas noches";
}
