import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { verifiedSession } from "@/lib/verified-session";
import styles from "./profile.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Mi perfil",
  robots: { index: false, follow: false }
};

export default async function ProfilePage() {
  const result = await verifiedSession();
  if (result.status === "anonymous") redirect("/api/auth/login?returnTo=/perfil");
  if (result.status === "unavailable")
    redirect("/acceso?estado=servicio-no-disponible&returnTo=/perfil");
  if (result.status !== "authenticated") return null;
  const { session } = result;

  return (
    <main className={styles.page}>
      <div className={styles.inner}>
        <nav aria-label="Migas de pan">
          <Link href="/">Inicio</Link>
          <span aria-hidden="true">/</span>
          <span>Mi perfil</span>
        </nav>
        <header className={styles.heading}>
          <p>Biblioteca Pablo Antonio Cuadra</p>
          <h1>Mi perfil</h1>
          <span>Tu identidad y tu sesión de acceso a la Biblioteca.</span>
        </header>
        <div className={styles.sheet}>
          <section aria-labelledby="identity-title">
            <h2 id="identity-title">{session.name}</h2>
            <p className={styles.note}>
              Información confirmada por tu proveedor de identidad. Para corregirla, contactá al
              responsable de tu cuenta.
            </p>
            <dl>
              {session.username ? (
                <div>
                  <dt>Identificador de cuenta</dt>
                  <dd>{session.username}</dd>
                </div>
              ) : null}
              {session.email ? (
                <div>
                  <dt>Correo verificado</dt>
                  <dd>{session.email}</dd>
                </div>
              ) : null}
              <div>
                <dt>Estado de sesión</dt>
                <dd>Identidad validada</dd>
              </div>
              <div>
                <dt>Vigencia máxima de esta sesión</dt>
                <dd>
                  <time dateTime={new Date(session.expiresAt * 1000).toISOString()}>
                    {new Intl.DateTimeFormat("es-NI", {
                      timeZone: "America/Managua",
                      dateStyle: "medium",
                      timeStyle: "short"
                    }).format(session.expiresAt * 1000)}{" "}
                    (Managua)
                  </time>
                </dd>
              </div>
            </dl>
          </section>
          <aside className={styles.session} aria-labelledby="session-title">
            <h2 id="session-title">Tu acceso</h2>
            <p>
              La identidad y el permiso de acceso son distintos. El permiso se verifica nuevamente
              al abrir cada recurso protegido.
            </p>
            <Link href="/#bases-de-datos">Bases de datos por suscripción →</Link>
            <form action="/api/auth/logout" method="post">
              <button type="submit">Cerrar sesión</button>
            </form>
            <small>
              Al salir se elimina la sesión del portal y se solicita el cierre en el proveedor de
              identidad.
            </small>
          </aside>
        </div>
      </div>
    </main>
  );
}
