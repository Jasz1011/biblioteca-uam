import type { Metadata } from "next";
import Link from "next/link";
import { Gateway, PageShell } from "@/components/page-shell";
import { discoverySectionLinks } from "@/lib/official-content";

export const metadata: Metadata = {
  title: "Acceso institucional",
  robots: { index: false, follow: false }
};

const messages = {
  configuracion: {
    title: "No pudimos iniciar el acceso institucional",
    description:
      "La configuración de autenticación no está disponible. Revisá el servicio local o intentá nuevamente más tarde."
  },
  "sesion-expirada": {
    title: "Tu sesión ya no es válida",
    description:
      "Volvé a ingresar mediante el acceso institucional antes de abrir una colección suscrita."
  },
  "transaccion-invalida": {
    title: "No pudimos completar el inicio de sesión",
    description:
      "La solicitud de autenticación expiró o no coincide con la iniciada. Intentá nuevamente."
  },
  "identidad-invalida": {
    title: "La identidad no pudo ser validada",
    description:
      "El proveedor no devolvió una identidad válida. Iniciá un nuevo acceso institucional."
  },
  "sin-permiso": {
    title: "Tu sesión no tiene acceso a esta colección",
    description:
      "La identidad fue validada, pero el proveedor no concedió el permiso requerido para los recursos suscritos."
  },
  "servicio-no-disponible": {
    title: "No pudimos comprobar tu acceso",
    description:
      "El servicio de autorización no está disponible en este momento. Intentá nuevamente cuando esté activo."
  },
  "recurso-no-encontrado": {
    title: "El recurso solicitado no está disponible",
    description: "El acceso no pertenece al inventario verificado de la Biblioteca."
  }
} as const;

export default async function AccessPage({
  searchParams
}: {
  searchParams: Promise<{ estado?: string }>;
}) {
  const { estado } = await searchParams;
  const message = messages[estado as keyof typeof messages] ?? messages["servicio-no-disponible"];

  return (
    <PageShell
      eyebrow="Acceso institucional"
      title={message.title}
      description={message.description}
      sectionLinks={discoverySectionLinks}
      variant="article"
    >
      <Gateway
        eyebrow="Verificación de acceso"
        title="Volvé a intentarlo de forma segura"
        description="El portal nunca solicita ni almacena tu contraseña institucional. La autenticación se realiza mediante el proveedor de identidad configurado."
        primary={{ label: "Acceso institucional", href: "/api/auth/login?returnTo=/recursos" }}
        secondary={{ label: "Volver a recursos", href: "/recursos" }}
      />
      <p>
        <Link className="ui-link" href="/contacto">
          Contactar a Biblioteca
        </Link>
      </p>
    </PageShell>
  );
}
