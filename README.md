# Nido 🪺

**App web para que las familias guarden los recuerdos, hitos y crecimiento de su bebé en un espacio privado.**

🔗 **En línea:** [nido-93ze.vercel.app](https://nido-93ze.vercel.app) (beta privada)

Fotos, primeras veces y medidas, en una línea del tiempo mes a mes. Avisa por correo de cada cumplemes, y mamá, papá y los abuelos lo ven desde su propio celular.

![Pantalla de inicio de Nido](docs/escritorio.png)

## Por qué lo hice

Lo hice inspirado en **mi sobrino**. Quería que mi familia tuviera un lugar propio y privado para guardar sus fotos y sus primeras veces, en vez de que se perdieran entre chats y la galería del celular.

Lo construí con ayuda de IA (Claude Code) y fui aprendiendo cómo funciona cada parte: Next.js, bases de datos con Supabase, seguridad y cómo publicar en Vercel.

---

## Qué hace

- **Línea del tiempo:** los recuerdos (momentos, hitos, medidas y notas) se agrupan por mes con la edad exacta del bebé.
- **Hitos del desarrollo:** un catálogo orientativo con su avance, y la opción de agregar hitos propios.
- **Crecimiento:** gráfica de peso y talla sobre las bandas de referencia de la OMS (P3–P97).
- **Avisos de cumplemes:** un correo el día anterior y otro el mismo día. Lo envía un cron diario, y cada persona puede darse de baja.
- **Familia:** invitaciones por enlace y roles Admin, Editor y Lector. El nido nunca se queda sin Admin.
- **Varios bebés** en el mismo nido, con selector.
- **Editar y borrar** recuerdos. Al borrar un hito vuelve a quedar pendiente, y al borrar una medida se quita de la gráfica.
- **Fotos:** se convierten de HEIC a JPEG y se comprimen en el navegador antes de subirlas.
- **Cuenta:** inicio con correo o Google, recuperación de contraseña y **borrado de cuenta** (derecho de cancelación, LFPDPPP).
- **Diseño adaptable:** pensado primero para el celular, con barra lateral en escritorio y modo oscuro automático.

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | Next.js 16 (App Router, Cache Components, Server Actions) · React 19 · Tailwind CSS 4 |
| Backend | Supabase: Auth, Postgres con Row Level Security y Storage privado |
| Correo | Resend (API HTTP) + Vercel Cron |
| Hosting | Vercel |
| Diseño | Figma (tokens de color y componentes) |

## Privacidad y seguridad

- **Row Level Security en todas las tablas:** cada usuario solo puede leer los datos de los nidos de los que es miembro, aunque falle la capa de la app.
- **Fotos en un bucket privado** con rutas `familia_id/…`, servidas con **URLs firmadas que caducan en 1 hora**.
- **Cada Server Action vuelve a verificar** la sesión y el rol. Las redirecciones solo van a rutas internas.
- **La clave secreta de Supabase** solo se usa en el servidor, en el cron de avisos y el borrado de cuenta.
- **Candado de publicación:** el build de producción falla si faltan las variables de Supabase, para que la app nunca se publique en modo demo.

## Correrla en local

```bash
npm install
npm run dev
```

Sin variables de entorno la app corre en **modo demo**, con datos de ejemplo, y no guarda nada.

Para conectarla de verdad:
1. Crea un proyecto en [supabase.com](https://supabase.com). En **SQL Editor**, ejecuta en orden los archivos de `supabase/migrations/`.
2. Copia `.env.example` como `.env.local` y llena los valores. Ahí se explica cada uno.
3. En Supabase, en **Authentication → URL Configuration**, agrega `http://localhost:3000/auth/callback` a las Redirect URLs.
4. Opcional: activa Google en **Authentication → Providers** y configura Resend y `CRON_SECRET` para los avisos por correo.

## Estructura

```
src/
  app/
    (visitante)/     Bienvenida, acceso, recuperar contraseña, invitaciones, baja de avisos
    (app)/           Inicio, historia, hitos, crecimiento, familia, bebés, recuerdos, cuenta
    (legal)/         Términos y aviso de privacidad
    api/cron/        Avisos diarios de cumplemes
  acciones/          Server Actions (cada una vuelve a verificar la sesión)
  components/        UI base y componentes de la app
  lib/
    datos.ts         Capa de acceso a datos
    edad.ts          Edad exacta, cumplemes y fechas en español
    oms.ts           Referencias OMS aproximadas (0–12 meses)
    fotos.ts         Conversión HEIC → JPEG y compresión en el navegador
  proxy.ts           Refresca la sesión y protege rutas
supabase/migrations/ Esquema SQL, políticas RLS y funciones
```

## Cómo se hizo

Diseñé Nido primero en Figma (pantallas para móvil y escritorio, componentes y tokens de color) y después lo programé y lo publiqué.

Lo desarrollé con ayuda de **Claude Code**, un asistente de programación con IA. Yo definí la idea, las funciones y las prioridades, probé cada versión con mi propia familia y tomé las decisiones de producto.

> Las referencias de la OMS son orientativas y no sustituyen la valoración de un pediatra.
