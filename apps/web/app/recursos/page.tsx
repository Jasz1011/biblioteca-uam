import type { Metadata } from "next";
import { EmptyState, ErrorState, ResourceCard } from "@biblioteca-uam/ui";
import { PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import type { Resource } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Recursos digitales",
  description: "Bases, repositorios y colecciones digitales para la comunidad UAM.",
  alternates: { canonical: "/recursos" }
};
export default async function ResourcesPage() {
  try {
    const items = await apiData<Resource[]>("/resources");
    return (
      <PageShell
        eyebrow="Investigar"
        title="Recursos seleccionados para aprender y crear"
        description="Accesos oficiales, notas claras y autenticación solo cuando sea necesaria."
      >
        {items.length ? (
          <div className="card-grid">
            {items.map((item) => (
              <ResourceCard
                key={item.id}
                eyebrow={item.category}
                title={item.title}
                description={item.description}
                {...(item.accessUrl ? { href: item.accessUrl } : {})}
                {...(item.accessNote ? { meta: item.accessNote } : {})}
              />
            ))}
          </div>
        ) : (
          <EmptyState title="No hay recursos publicados">
            Los recursos aparecerán al ser aprobados.
          </EmptyState>
        )}
      </PageShell>
    );
  } catch {
    return (
      <PageShell title="Recursos digitales" description="Colecciones y herramientas">
        <ErrorState>No fue posible cargar los recursos.</ErrorState>
      </PageShell>
    );
  }
}
