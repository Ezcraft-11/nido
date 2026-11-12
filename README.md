# Nido 🪺

App web para que las familias guarden los recuerdos, hitos y crecimiento de su bebé en un espacio privado.

**Stack:** Next.js 16 (App Router, Cache Components) · React 19 · Tailwind CSS 4 · Supabase (Auth, Postgres con RLS y Storage privado).

## Probarla ya (modo demo)

```bash
npm install
npm run dev
```

Abre <http://localhost:3000>. Sin variables de entorno la app corre en **modo demo** con datos de ejemplo (Valentina, 5 meses) y no guarda nada.

## Conectar Supabase

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. En **SQL Editor**, pega y ejecuta `supabase/migrations/20261111000000_esquema_inicial.sql`.
   Crea las tablas, las políticas de privacidad (RLS), el bucket privado `recuerdos` y el catálogo de hitos.
3. Copia `.env.example` como `.env.local` y llena `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   (Project Settings → API).
4. En **Authentication → URL Configuration**:
   - Site URL: `http://localhost:3000` (en producción, tu dominio).
   - Redirect URLs: agrega `http://localhost:3000/auth/callback` (y la de producción).
5. (Opcional) Inicio con Google y Apple, en **Authentication → Providers**:
   - **Google:** crea un cliente OAuth en Google Cloud Console con el *redirect URI* que te muestra Supabase.
   - **Apple:** requiere cuenta de Apple Developer (Services ID + key).
6. Reinicia `npm run dev`.

## Estructura

```
src/
  app/
    (visitante)/        Bienvenida, iniciar sesión, crear cuenta, recuperar, invitación
    (app)/              Inicio, historia, hitos, crecimiento, familia, nuevo recuerdo
    onboarding/         Perfil del bebé (crea el nido familiar)
    auth/callback/      Regreso de correos de confirmación y de Google/Apple
  acciones/             Server Actions (cada una vuelve a verificar la sesión)
  components/ui/        Botón, campo, etiqueta, avatar, íconos… (tokens del diseño en Figma)
  components/app/       Navegación, tarjetas, gráfica OMS, formularios
  lib/
    datos.ts            Capa de acceso a datos (verifica sesión + RLS)
    edad.ts             Edad exacta, cumplemes y fechas en español
    oms.ts              Referencias OMS aproximadas (peso/talla, 0–12 meses)
  proxy.ts              Refresca la sesión y protege rutas (antes "middleware")
supabase/migrations/    Esquema SQL
```

## Privacidad

- Todas las tablas tienen **Row Level Security**: un usuario solo puede leer datos de los nidos de los que es miembro.
- Las fotos se guardan en un bucket **privado** con rutas `familia_id/…` y se muestran con **URLs firmadas que caducan en 1 hora**.
- Roles: **Admin** (todo, invita), **Editor** (agrega recuerdos), **Lector** (solo ve).
- Los recuerdos pueden marcarse como "solo administradores".

## Diseño

Los tokens de color de `src/app/globals.css` corresponden 1:1 a las colecciones de variables
"Nido · Color · Claro / Oscuro" del archivo de Figma. El modo oscuro sigue la preferencia del sistema.
