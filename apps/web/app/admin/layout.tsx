import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminNavigation } from "@/components/admin-navigation";
import { getSession } from "@/lib/auth";
import "./admin.css";

export const metadata: Metadata = {
  title: { default: "Administración", template: "%s · Administración Biblioteca UAM" },
  robots: { index: false, follow: false }
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/api/auth/login?returnTo=/admin");
  if (!session.roles.includes("content_editor") && !session.roles.includes("library_operator"))
    redirect("/?authError=forbidden");
  return (
    <div className="operations-shell">
      <AdminNavigation roles={session.roles} />
      <div className="operations-workspace">
        <header className="operations-topbar">
          <div>
            <span className="operations-topbar__mark" aria-hidden="true" />
            <p>Operación diaria de la biblioteca</p>
          </div>
          <div className="operations-user">
            <span aria-hidden="true">{session.name.slice(0, 1).toUpperCase()}</span>
            <strong>{session.name}</strong>
            <a href="/api/auth/logout">Salir</a>
          </div>
        </header>
        <div className="operations-content">{children}</div>
      </div>
    </div>
  );
}
