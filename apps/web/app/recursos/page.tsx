import { redirect } from "next/navigation";
import { ErrorState } from "@biblioteca-uam/ui";
import { LinkLedger, PageSection, PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import { discoverySectionLinks } from "@/lib/official-content";
import type { Resource } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ResourcesPage() {
  const response = await apiData<Resource[]>("/resources").catch(() => null);
  const resources = response?.filter((item) => !item.isDevelopmentSeed) ?? [];
  if (response !== null && resources.length === 0) redirect("/#bases-de-datos");

  return (
    <PageShell
      title="Recursos digitales"
      description="Recursos publicados por la Biblioteca."
      sectionLinks={discoverySectionLinks}
      variant="directory"
    >
      {response === null ? (
        <ErrorState title="No pudimos cargar los recursos">
          Volvé a cargar la página o consultá los accesos de la portada.
        </ErrorState>
      ) : (
        <PageSection title="Recursos publicados">
          <LinkLedger
            label="Recursos publicados"
            items={resources.map((item) => ({
              title: item.title,
              description: item.description,
              meta: item.category,
              href: `/recursos/${item.slug}`,
              action: "Ver recurso"
            }))}
          />
        </PageSection>
      )}
    </PageShell>
  );
}
