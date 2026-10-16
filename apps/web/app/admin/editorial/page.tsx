import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { OperationsPageHeader } from "@/components/operations-ui";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Gestión editorial" };

const editorialSections = [
  [
    "01",
    "Contenido institucional",
    "Páginas informativas, políticas y textos estables.",
    "/admin/contenido"
  ],
  ["02", "Noticias", "Actualidad y categorías visibles en el portal.", "/admin/noticias"],
  ["03", "Eventos", "Agenda, fechas y ubicaciones de la Biblioteca.", "/admin/eventos"],
  ["04", "Recursos", "Colecciones digitales y accesos oficiales.", "/admin/recursos"],
  ["05", "Servicios", "Acompañamiento y atención bibliotecaria.", "/admin/servicios"],
  [
    "06",
    "Preguntas frecuentes",
    "Respuestas públicas organizadas por categoría.",
    "/admin/preguntas-frecuentes"
  ]
] as const;

export default async function EditorialPage() {
  const session = await getSession();
  if (!session?.roles.includes("content_editor")) redirect("/admin");

  return (
    <>
      <OperationsPageHeader
        eyebrow="Portal público"
        title="Gestión editorial"
        description="Publicá y mantené la información de la Biblioteca. Cada mutación se valida en la API y deja una entrada de auditoría."
      />
      <div className="operations-editorial-list">
        {editorialSections.map(([index, title, description, href]) => (
          <Link key={href} href={href}>
            <span aria-hidden="true">{index}</span>
            <span>
              <h2>{title}</h2>
              <p>{description}</p>
            </span>
            <ArrowRight aria-hidden="true" />
          </Link>
        ))}
      </div>
    </>
  );
}
