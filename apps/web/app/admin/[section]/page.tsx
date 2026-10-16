import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AdminContentManager } from "@/components/admin-content-manager";
import { OperationsError } from "@/components/operations-error";
import { OperationsPageHeader } from "@/components/operations-ui";
import { adminApi } from "@/lib/admin-api";
import { getSession } from "@/lib/auth";
import type { AdminItem } from "@/lib/types";

const sections: Record<string, { resource: string; label: string; description: string }> = {
  contenido: {
    resource: "pages",
    label: "Página",
    description: "Páginas institucionales, accesibilidad y privacidad."
  },
  noticias: {
    resource: "news",
    label: "Noticia",
    description: "Actualidad editorial publicada en el portal."
  },
  eventos: { resource: "events", label: "Evento", description: "Agenda, fechas y ubicaciones." },
  recursos: {
    resource: "resources",
    label: "Recurso",
    description: "Colecciones digitales y accesos oficiales."
  },
  servicios: {
    resource: "services",
    label: "Servicio",
    description: "Acompañamiento ofrecido por la Biblioteca."
  },
  "preguntas-frecuentes": {
    resource: "faq",
    label: "Pregunta",
    description: "Respuestas agrupadas para el portal público."
  }
};

export async function generateMetadata({
  params
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const { section } = await params;
  return { title: sections[section]?.label ?? "Administración" };
}
export default async function AdminSection({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const config = sections[section];
  if (!config) notFound();
  const session = await getSession();
  if (!session?.roles.includes("content_editor")) redirect("/admin");
  try {
    const response = await adminApi<{ data: AdminItem[] }>(`content/${config.resource}`);
    return (
      <>
        <OperationsPageHeader
          eyebrow="Gestión editorial"
          title={config.label}
          description={config.description}
          action={{ href: "/admin/editorial", label: "Volver a Editorial" }}
        />
        <AdminContentManager
          initialItems={response.data}
          resource={config.resource}
          label={config.label}
        />
      </>
    );
  } catch {
    return (
      <>
        <OperationsPageHeader
          eyebrow="Gestión editorial"
          title={config.label}
          description={config.description}
          action={{ href: "/admin/editorial", label: "Volver a Editorial" }}
        />
        <OperationsError title="No pudimos consultar el contenido editorial" />
      </>
    );
  }
}
