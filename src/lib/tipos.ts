export type Rol = "admin" | "editor" | "lector";
export type TipoRecuerdo = "momento" | "hito" | "medida" | "nota";
export type Sexo = "f" | "m";

export type Usuario = { id: string; nombre: string; email: string };

export type Bebe = {
  id: string;
  familiaId: string;
  nombre: string;
  fechaNacimiento: string; // YYYY-MM-DD
  sexo: Sexo | null;
  pesoNacerKg: number | null;
  tallaNacerCm: number | null;
  fotoUrl: string | null;
};

export type Contexto = {
  usuario: Usuario;
  familiaId: string;
  familiaNombre: string;
  rol: Rol;
  bebe: Bebe;
  bebes: Pick<Bebe, "id" | "nombre">[];
};

export type Recuerdo = {
  id: string;
  tipo: TipoRecuerdo;
  titulo: string;
  texto: string | null;
  fecha: string; // YYYY-MM-DD
  autor: string;
  fotos: string[]; // URLs firmadas (o vacías en demo)
  cumplemes?: number; // cuando el recuerdo es la foto mensual
};

export type Medida = { id: string; fecha: string; pesoKg: number | null; tallaCm: number | null };

export type HitoCatalogo = {
  id: string;
  titulo: string;
  categoria: "motriz" | "social" | "lenguaje" | "alimentacion";
  desdeMes: number;
  hastaMes: number;
};

export type HitoLogrado = { hitoId: string | null; titulo: string; fecha: string; fotoUrl: string | null };

export type Miembro = {
  userId: string;
  nombre: string;
  email: string;
  parentesco: string | null;
  rol: Rol;
  esTu: boolean;
};

export type Invitacion = {
  id: string;
  email: string;
  rol: Rol;
  parentesco: string | null;
  expira: string;
};
