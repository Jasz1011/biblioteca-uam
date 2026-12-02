import { redirect } from "next/navigation";
import { ErrorState } from "@biblioteca-uam/ui";
import { LinkLedger, PageSection, PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import type { Service } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const response = await apiData<Service[]>("/services").catch(() => null);
  const services = response?.filter((item) => !item.isDevelopmentSeed) ?? [];
  if (response !== null && services.length === 0) redirect("/#atencion");

  return (
    <PageShell
      title="Servicios de Biblioteca"
      description="Información publicada por la Biblioteca."
      variant="directory"
    >
      {response === null ? (
        <ErrorState title="No pudimos cargar los servicios">
          Volvé a cargar la página o consultá los accesos de la portada.
        </ErrorState>
      ) : (
        <PageSection title="Servicios publicados">
          <LinkLedger
            label="Servicios publicados"
            items={services.map((item) => ({
              title: item.name,
              description: item.summary,
              href: `/servicios/${item.slug}`,
              action: "Ver información"
            }))}
          />
        </PageSection>
      )}
    </PageShell>
  );
}
