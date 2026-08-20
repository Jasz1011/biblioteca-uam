import type { Metadata } from "next";
import { EmptyState, ErrorState, ServiceCard } from "@biblioteca-uam/ui";
import { PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import type { Service } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Servicios",
  description: "Asesoría, formación y espacios para la comunidad de la Biblioteca UAM.",
  alternates: { canonical: "/servicios" }
};
export default async function ServicesPage() {
  try {
    const items = await apiData<Service[]>("/services");
    return (
      <PageShell
        eyebrow="Acompañamiento"
        title="Servicios que convierten preguntas en caminos"
        description="Orientación bibliotecaria para buscar, evaluar, organizar y utilizar información."
      >
        {items.length ? (
          <div className="card-grid">
            {items.map((item) => (
              <ServiceCard
                key={item.id}
                eyebrow={item.audience}
                title={item.name}
                description={item.summary}
                href={`/servicios/${item.slug}`}
              />
            ))}
          </div>
        ) : (
          <EmptyState title="Aún no hay servicios publicados">
            Contactá a la Biblioteca para recibir orientación personalizada.
          </EmptyState>
        )}
      </PageShell>
    );
  } catch {
    return (
      <PageShell title="Servicios" description="Acompañamiento bibliotecario">
        <ErrorState>No fue posible obtener los servicios.</ErrorState>
      </PageShell>
    );
  }
}
