import type { Metadata } from "next";
import Link from "next/link";
import { dato, LEGAL } from "@/lib/legal";

export const metadata: Metadata = { title: "Términos de uso" };

export default function Terminos() {
  const responsable = dato(LEGAL.responsable, "Nombre del responsable");
  const correo = dato(LEGAL.correo, "correo de contacto");
  return (
    <>
      <h1>Términos de uso</h1>
      <p className="resumen">
        Nido es un espacio privado para que tu familia guarde los recuerdos de tu bebé. Tus fotos siguen siendo tuyas.
        Al crear una cuenta aceptas estos términos y nuestro <Link href="/privacidad">Aviso de privacidad</Link>.
      </p>

      <h2>1. El servicio</h2>
      <p>
        Nido, operado por {responsable}, te permite registrar recuerdos, fotos, hitos y medidas de crecimiento de tu bebé
        y compartirlos con las personas que invites. Por ahora el servicio es gratuito; si algún día hubiera funciones de
        pago, te lo diríamos antes y nunca afectaría el acceso a lo que ya guardaste.
      </p>

      <h2>2. Tu cuenta</h2>
      <ul>
        <li>Debes ser mayor de edad y ser madre, padre, tutor o familiar autorizado del bebé que registres.</li>
        <li>Eres responsable de mantener segura tu contraseña y de la actividad en tu cuenta.</li>
        <li>Quien crea un nido es su administrador y decide a quién invitar y con qué rol (Admin, Editor o Lector).</li>
      </ul>

      <h2>3. Tu contenido</h2>
      <ul>
        <li>Las fotos, notas y datos que subes <b>son tuyos</b>. Solo nos das permiso para guardarlos y mostrarlos a los miembros de tu nido, con el único fin de prestarte el servicio.</li>
        <li>Solo sube contenido que tengas derecho a compartir y que respete la dignidad de tu bebé y de otras personas.</li>
        <li>Está prohibido usar Nido para contenido ilegal, que dañe a menores o que vulnere derechos de terceros. Podemos suspender cuentas que lo hagan.</li>
      </ul>

      <h2>4. Información de salud</h2>
      <p>
        Las curvas de crecimiento, rangos e hitos sugeridos son <b>referencias orientativas</b> basadas en patrones de la
        OMS. <b>No son un diagnóstico ni consejo médico.</b> Cada bebé tiene su ritmo: ante cualquier duda, consulta
        siempre con tu pediatra.
      </p>

      <h2>5. Disponibilidad y respaldos</h2>
      <p>
        Hacemos lo posible por que Nido esté disponible y tus recuerdos seguros, pero no podemos garantizar que el
        servicio funcione sin interrupciones. Te recomendamos conservar también tus fotos originales.
      </p>

      <h2>6. Cancelar tu cuenta</h2>
      <p>
        Puedes dejar de usar Nido cuando quieras y borrar tu cuenta desde <b>Familia → Borrar mi cuenta</b>, o pedirlo escribiendo
        a <a href={`mailto:${LEGAL.correo}`}>{correo}</a>. Si eres la única persona del nido, se borra también con todos sus
        recuerdos. Si hay más familia, el nido sigue para ellos y, si eras el único Admin, otra persona toma ese rol.
      </p>

      <h2>7. Cambios</h2>
      <p>Podemos actualizar estos términos; si el cambio es importante, te avisaremos antes de que entre en vigor.</p>

      <h2>8. Ley aplicable</h2>
      <p>Estos términos se rigen por las leyes de los Estados Unidos Mexicanos.</p>
    </>
  );
}
