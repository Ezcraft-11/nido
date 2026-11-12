import type { Sexo } from "./tipos";

/**
 * Referencias aproximadas de los Patrones de Crecimiento Infantil de la OMS
 * (percentiles 3, 50 y 97) del nacimiento a los 12 meses, por mes cumplido.
 * Son orientativas: la app siempre recomienda consultar con el pediatra.
 */
type Curva = { p3: number[]; p50: number[]; p97: number[] };

const PESO: Record<Sexo, Curva> = {
  f: {
    p3: [2.4, 3.2, 3.9, 4.5, 5.0, 5.4, 5.7, 6.0, 6.3, 6.5, 6.7, 6.9, 7.0],
    p50: [3.2, 4.2, 5.1, 5.8, 6.4, 6.9, 7.3, 7.6, 7.9, 8.2, 8.5, 8.7, 8.9],
    p97: [4.2, 5.4, 6.5, 7.4, 8.1, 8.7, 9.2, 9.6, 10.0, 10.4, 10.7, 11.0, 11.3],
  },
  m: {
    p3: [2.5, 3.4, 4.4, 5.1, 5.6, 6.1, 6.4, 6.7, 7.0, 7.2, 7.5, 7.7, 7.8],
    p50: [3.3, 4.5, 5.6, 6.4, 7.0, 7.5, 7.9, 8.3, 8.6, 8.9, 9.2, 9.4, 9.6],
    p97: [4.4, 5.8, 7.1, 8.0, 8.7, 9.3, 9.8, 10.3, 10.7, 11.0, 11.4, 11.7, 12.0],
  },
};

const TALLA: Record<Sexo, Curva> = {
  f: {
    p3: [45.6, 50.0, 53.2, 55.8, 58.0, 59.9, 61.5, 62.9, 64.3, 65.6, 66.8, 68.0, 69.2],
    p50: [49.1, 53.7, 57.1, 59.8, 62.1, 64.0, 65.7, 67.3, 68.7, 70.1, 71.5, 72.8, 74.0],
    p97: [52.7, 57.4, 60.9, 63.8, 66.2, 68.2, 70.0, 71.6, 73.2, 74.7, 76.1, 77.5, 78.9],
  },
  m: {
    p3: [46.3, 51.1, 54.7, 57.6, 60.0, 61.9, 63.6, 65.1, 66.5, 67.7, 69.0, 70.2, 71.3],
    p50: [49.9, 54.7, 58.4, 61.4, 63.9, 65.9, 67.6, 69.2, 70.6, 72.0, 73.3, 74.5, 75.7],
    p97: [53.4, 58.4, 62.2, 65.3, 67.8, 69.9, 71.6, 73.2, 74.7, 76.2, 77.6, 78.9, 80.2],
  },
};

export type Indicador = "peso" | "talla";

/** Sin sexo registrado se usa el promedio de ambas curvas. */
export function curvaOMS(indicador: Indicador, sexo: Sexo | null): Curva {
  const tabla = indicador === "peso" ? PESO : TALLA;
  if (sexo) return tabla[sexo];
  const prom = (k: keyof Curva) => tabla.f[k].map((v, i) => +((v + tabla.m[k][i]) / 2).toFixed(1));
  return { p3: prom("p3"), p50: prom("p50"), p97: prom("p97") };
}

/** Interpola un valor de la curva para una edad en meses (con decimales). */
export function valorEnMes(serie: number[], mes: number) {
  const m = Math.min(Math.max(mes, 0), serie.length - 1);
  const i = Math.floor(m);
  if (i >= serie.length - 1) return serie[serie.length - 1];
  return serie[i] + (serie[i + 1] - serie[i]) * (m - i);
}

/**
 * Posición aproximada dentro del rango típico, expresada en lenguaje amable.
 * No calcula un percentil clínico exacto.
 */
export function lecturaRango(valor: number, curva: Curva, mes: number) {
  const p3 = valorEnMes(curva.p3, mes);
  const p50 = valorEnMes(curva.p50, mes);
  const p97 = valorEnMes(curva.p97, mes);
  if (valor < p3) return { etiqueta: "Por debajo del rango típico", dentro: false };
  if (valor > p97) return { etiqueta: "Por encima del rango típico", dentro: false };
  const cerca = Math.abs(valor - p50) <= (p97 - p3) * 0.12;
  return { etiqueta: cerca ? "Cerca de la mediana" : valor > p50 ? "Arriba de la mediana" : "Debajo de la mediana", dentro: true };
}
