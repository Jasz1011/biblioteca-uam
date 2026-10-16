import type { Metadata } from "next";
import { Gateway, LinkLedger, PageSection, PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import { repositoryUrl, researchSectionLinks } from "@/lib/official-content";
import type { Thesis } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tesis y producción académica",
  description: "Accedé al Repositorio Institucional de la Universidad Americana.",
  alternates: { canonical: "/tesis" }
};

export default async function ThesesPage() {
  const publishedTheses = await apiData<Thesis[]>("/theses").catch(() => []);

  return (
    <PageShell
      eyebrow="Repositorio institucional"
      title="Tesis y producción académica"
      description="Consultá la producción académica preservada por la UAM desde su fuente institucional."
      sectionLabel="Investigación y descubrimiento"
      sectionLinks={researchSectionLinks}
      variant="directory"
    >
      {publishedTheses.length ? (
        <PageSection
          eyebrow="Metadatos públicos"
          title="Producción académica publicada"
          description="Registros disponibles en el portal con enlace a su fuente institucional."
        >
          <LinkLedger
            label="Tesis publicadas"
            items={publishedTheses
              .filter((item) => !item.isDevelopmentSeed)
              .map((item) => ({
                title: item.title,
                description: item.abstract,
                meta: `${item.faculty} · ${item.year}`,
                href: `/tesis/${item.slug}`,
                action: "Ver metadatos"
              }))}
          />
        </PageSection>
      ) : null}
      <Gateway
        eyebrow="Fuente oficial"
        title="Repositorio Institucional UAM"
        description="La búsqueda, los metadatos y los documentos se consultan directamente en Acervo UAM, el repositorio institucional de la Universidad Americana."
        primary={{
          label: "Abrir Acervo UAM",
          href: repositoryUrl,
          external: true
        }}
      />
    </PageShell>
  );
}
