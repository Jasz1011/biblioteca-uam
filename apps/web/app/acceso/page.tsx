import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, LockKeyhole, RefreshCw, ShieldCheck, TriangleAlert } from "lucide-react";
import { publicSiteOrigin, safeReturnTo } from "@/lib/auth";
import styles from "./access.module.css";

export const metadata: Metadata = {
  title: "Acceso institucional",
  robots: { index: false, follow: false }
};

const messages = {
  "solo-personal-bibliotecario": {
    title: "Acceso exclusivo para personal bibliotecario",
    description:
      "Tu cuenta no tiene autorización para el inventario de tesis. El acceso de estudiantes a los recursos de la Biblioteca se mantiene disponible.",
    retry: false
  },
  configuracion: {
    title: "El acceso institucional necesita atención",
    description:
      "La configuración de identidad no está disponible. Podés volver al portal o contactar a Biblioteca.",
    retry: false
  },
  "sesion-expirada": {
    title: "Tu sesión finalizó",
    description: "Ingresá nuevamente para continuar hacia el recurso que estabas consultando.",
    retry: true
  },
  "transaccion-invalida": {
    title: "La solicitud de acceso expiró",
    description:
      "Por seguridad, iniciá una nueva solicitud. Conservaremos el destino que seleccionaste.",
    retry: true
  },
  "identidad-invalida": {
    title: "No pudimos validar la identidad",
    description:
      "El proveedor no confirmó una identidad válida. Intentá iniciar el acceso nuevamente.",
    retry: true
  },
  "sin-permiso": {
    title: "Tu cuenta no tiene permiso para este recurso",
    description:
      "La identidad fue validada, pero no posee el permiso requerido. Biblioteca puede orientarte sobre la disponibilidad.",
    retry: false
  },
  "servicio-no-disponible": {
    title: "No pudimos comprobar el acceso",
    description:
      "El servicio de autorización no está respondiendo. Intentá nuevamente dentro de unos minutos.",
    retry: true
  },
  "recurso-no-encontrado": {
    title: "El recurso ya no está disponible",
    description: "El destino solicitado no pertenece al inventario publicado o fue retirado.",
    retry: false
  }
} as const;

export default async function AccessPage({
  searchParams
}: {
  searchParams: Promise<{ estado?: string; returnTo?: string }>;
}) {
  const { estado, returnTo: requestedReturnTo } = await searchParams;
  const message = messages[estado as keyof typeof messages] ?? messages["servicio-no-disponible"];
  const returnTo = safeReturnTo(requestedReturnTo, publicSiteOrigin());
  const loginHref = `/api/auth/login?returnTo=${encodeURIComponent(returnTo)}`;

  return (
    <div className={styles.page}>
      <main className={`site-container ${styles.main}`}>
        <nav className={styles.breadcrumb} aria-label="Migas de pan">
          <Link href="/">Inicio</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Acceso institucional</span>
        </nav>

        <section className={styles.accessFrame}>
          <div className={styles.contextPanel}>
            <div className={styles.contextMark} aria-hidden="true">
              <span>UAM</span>
              <i />
              <small>BIBLIOTECA</small>
            </div>
            <div>
              <p>Biblioteca Pablo Antonio Cuadra</p>
              <h1>Tu identidad abre la puerta. Nosotros protegemos el recorrido.</h1>
            </div>
            <ul aria-label="Características del acceso">
              <li>
                <ShieldCheck aria-hidden="true" /> La contraseña se procesa en el proveedor de
                identidad.
              </li>
              <li>
                <LockKeyhole aria-hidden="true" /> El permiso se comprueba antes de abrir cada
                recurso protegido.
              </li>
            </ul>
          </div>

          <div className={styles.statusPanel} role="alert">
            <span className={styles.statusIcon} aria-hidden="true">
              <TriangleAlert />
            </span>
            <p className={styles.statusLabel}>Acceso institucional</p>
            <h2>{message.title}</h2>
            <p className={styles.statusDescription}>{message.description}</p>

            <div className={styles.actions}>
              {message.retry ? (
                <a className={styles.primaryAction} href={loginHref}>
                  Intentar nuevamente <RefreshCw aria-hidden="true" />
                </a>
              ) : (
                <Link className={styles.primaryAction} href="/recursos">
                  Volver a recursos <ArrowLeft aria-hidden="true" />
                </Link>
              )}
              <Link
                className={styles.secondaryAction}
                href={estado === "solo-personal-bibliotecario" ? "/perfil" : "/contacto"}
              >
                {estado === "solo-personal-bibliotecario"
                  ? "Ver mi cuenta y cerrar sesión"
                  : "Contactar a Biblioteca"}
              </Link>
            </div>

            <p className={styles.securityNote}>
              El portal no solicita ni almacena tu contraseña institucional.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
