import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@biblioteca-uam/ui";

export const metadata: Metadata = { title: "Panel" };
const sections = [
  ["Contenido", "Páginas editoriales y políticas", "/admin/contenido"],
  ["Noticias", "Actualidad y categorías", "/admin/noticias"],
  ["Eventos", "Agenda y ubicaciones", "/admin/eventos"],
  ["Recursos", "Colecciones y accesos", "/admin/recursos"],
  ["Servicios", "Acompañamiento bibliotecario", "/admin/servicios"],
  ["Preguntas frecuentes", "Respuestas públicas", "/admin/preguntas-frecuentes"],
  ["Auditoría", "Últimas acciones editoriales", "/admin/auditoria"]
] as const;

export default function AdminPage() {
  return (
    <>
      <div className="admin-title">
        <Badge>Desarrollo local OIDC</Badge>
        <h1>Contenido claro, cambios trazables.</h1>
        <p className="prose">
          Administrá borradores y publicaciones. Cada mutación se valida en la API y queda
          registrada.
        </p>
      </div>
      <div className="admin-grid">
        {sections.map(([title, description, href]) => (
          <Link className="admin-tile" key={href} href={href}>
            <h2>{title}</h2>
            <p>{description}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
