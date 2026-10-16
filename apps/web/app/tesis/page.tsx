import type { Metadata } from "next";
import { Gateway, PageShell } from "@/components/page-shell";
import { repositoryUrl, researchSectionLinks } from "@/lib/official-content";

export const metadata: Metadata = {
  title: "Tesis y producción académica",
  description: "Accedé al Repositorio Institucional de la Universidad Americana.",
  alternates: { canonical: "/tesis" }
};

export default function ThesesPage() {
  return (
    <PageShell
      eyebrow="Repositorio institucional"
      title="Tesis y producción académica"
      description="Consultá la producción académica preservada por la UAM desde su fuente institucional."
      sectionLabel="Investigación y descubrimiento"
      sectionLinks={researchSectionLinks}
      variant="directory"
    >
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
