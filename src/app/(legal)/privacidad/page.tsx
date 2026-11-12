import type { Metadata } from "next";
import { dato, LEGAL } from "@/lib/legal";

export const metadata: Metadata = { title: "Aviso de privacidad" };

export default function Privacidad() {
  const responsable = dato(LEGAL.responsable, "Nombre del responsable");
  const correo = dato(LEGAL.correo, "correo de contacto");
  return (
    <>
      <h1>Aviso de privacidad</h1>
      <p className="resumen">
        En corto: guardamos los recuerdos de tu bebé solo para tu familia. No vendemos tus datos, no mostramos publicidad
        y no usamos tus fotos para nada más que mostrártelas a ti y a quien tú invites.
      </p>

      <h2>1. Quién es responsable de tus datos</h2>
      <p>
        {responsable}
        {LEGAL.domicilio && <>, con domicilio en {LEGAL.domicilio}</>}, es responsable del tratamiento de los datos personales que
        recabamos a través de Nido, conforme a la Ley Federal de Protección de Datos Personales en Posesión de los
        Particulares. Puedes contactarnos en <a href={`mailto:${LEGAL.correo}`}>{correo}</a>.
      </p>

      <h2>2. Qué datos recabamos</h2>
      <ul>
        <li><b>De ti:</b> nombre, correo electrónico y contraseña (guardada cifrada). Si entras con Google, recibimos tu nombre y correo de esa cuenta.</li>
        <li><b>De tu bebé:</b> nombre o apodo, fecha de nacimiento, sexo (opcional), peso y talla, fotos, notas e hitos que tú decidas guardar.</li>
        <li><b>De tu familia:</b> correos de las personas que invites, su parentesco y su rol en el nido.</li>
        <li><b>Técnicos:</b> cookies estrictamente necesarias para mantener tu sesión iniciada. No usamos cookies de rastreo ni de publicidad.</li>
      </ul>
      <p>
        Los datos de tu bebé son de una persona menor de edad y el peso y la talla pueden considerarse datos relacionados
        con la salud. Por eso solo deben registrarlos su madre, padre o tutor, quien con su registro otorga su
        consentimiento expreso para este tratamiento.
      </p>

      <h2>3. Para qué los usamos</h2>
      <ul>
        <li>Crear y proteger tu cuenta y tu nido familiar.</li>
        <li>Guardar y mostrar recuerdos, hitos y medidas solo a los miembros de tu nido, según su rol.</li>
        <li>Calcular la edad de tu bebé, sus cumplemes y mostrar referencias orientativas de crecimiento.</li>
        <li>Enviarte correos necesarios del servicio (confirmar cuenta, recuperar contraseña) y, si los activas, avisos de cumplemes.</li>
      </ul>
      <p>
        <b>No</b> usamos tus datos para publicidad, <b>no</b> los vendemos, <b>no</b> los compartimos con fines comerciales
        y <b>no</b> los usamos para entrenar modelos de inteligencia artificial.
      </p>

      <h2>4. Con quién se comparten</h2>
      <p>Solo con proveedores que nos ayudan a operar el servicio y que tratan los datos por nuestra cuenta (encargados):</p>
      <ul>
        <li><b>Supabase</b> — base de datos, autenticación y almacenamiento de fotos. Los servidores pueden estar fuera de México (por ejemplo, Estados Unidos).</li>
        <li><b>Vercel</b> — alojamiento de la aplicación web.</li>
        <li><b>Resend</b> — envío de los avisos de cumplemes por correo (recibe tu correo, tu nombre y el nombre del bebé). Puedes apagarlos en Familia o con el enlace de cada correo.</li>
        <li><b>Google</b> — solo si eliges iniciar sesión con tu cuenta de Google.</li>
      </ul>
      <p>Fuera de eso, solo compartiríamos datos si una autoridad competente lo requiere conforme a la ley.</p>

      <h2>5. Cómo los protegemos</h2>
      <ul>
        <li>Cada nido es privado: la base de datos solo permite leer información a los miembros de esa familia.</li>
        <li>Las fotos se guardan en un almacenamiento privado, cifrado en reposo, y se muestran con enlaces que caducan en una hora.</li>
        <li>Todo viaja cifrado (HTTPS). No existen perfiles públicos ni aparecen en buscadores.</li>
      </ul>

      <h2>6. Tus derechos (ARCO)</h2>
      <p>
        Puedes <b>acceder</b> a tus datos, <b>rectificarlos</b>, <b>cancelarlos</b> (pedir que los borremos) u <b>oponerte</b> a su
        tratamiento, así como revocar tu consentimiento. Escríbenos a <a href={`mailto:${LEGAL.correo}`}>{correo}</a> desde el correo
        de tu cuenta indicando qué solicitas. Te responderemos en un plazo máximo de 20 días hábiles. También puedes borrar tu
        cuenta tú mismo en cualquier momento desde <b>Familia → Borrar mi cuenta</b>.
      </p>

      <h2>7. Cuánto tiempo los conservamos</h2>
      <p>
        Mientras tu cuenta y tu nido existan. Al borrar tu cuenta eliminamos tu nombre, tu correo y tu acceso. Si eres la única
        persona del nido, también lo borramos con todos sus recuerdos y fotos. Si hay más familia, el nido sigue para ellos con los
        recuerdos que agregaste, ya sin tu nombre. Solo conservamos lo que la ley nos obligue.
      </p>

      <h2>8. Cambios a este aviso</h2>
      <p>Si cambia algo importante, te avisaremos dentro de la app o por correo antes de que entre en vigor.</p>
    </>
  );
}
