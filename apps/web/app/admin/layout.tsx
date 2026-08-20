import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: { default: "Administración", template: "%s · Administración Biblioteca UAM" },
  robots: { index: false, follow: false }
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/api/auth/login?returnTo=/admin");
  if (!session.roles.includes("content_editor")) redirect("/?authError=forbidden");
  return (
    <div className="admin-shell">
      <header className="admin-bar">
        <div>
          <strong>Backoffice Biblioteca UAM</strong>
          <p>{session.name} · editor de contenido</p>
        </div>
        <nav aria-label="Navegación administrativa">
          <Link href="/admin">Panel</Link> · <a href="/api/auth/logout">Cerrar sesión</a>
        </nav>
      </header>
      {children}
    </div>
  );
}
