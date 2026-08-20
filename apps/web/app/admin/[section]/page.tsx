import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ErrorState } from "@biblioteca-uam/ui";
import { AdminContentManager } from "@/components/admin-content-manager";
import { adminApi } from "@/lib/admin-api";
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
  try {
    const response = await adminApi<{ data: AdminItem[] }>(`content/${config.resource}`);
    return (
      <>
        <div className="admin-title">
          <p className="ui-eyebrow">Gestión editorial</p>
          <h1>{config.label}</h1>
          <p>{config.description}</p>
        </div>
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
        <div className="admin-title">
          <h1>{config.label}</h1>
        </div>
        <ErrorState>
          No fue posible consultar la API administrativa. Revisá la sesión y el estado de Keycloak.
        </ErrorState>
      </>
    );
  }
}
