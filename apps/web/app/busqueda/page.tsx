import type { Metadata } from "next";
import { Gateway, LinkLedger, PageSection, PageShell } from "@/components/page-shell";
import {
  discoverySectionLinks,
  journalsUrl,
  openAccessUrl,
  openAccessAreas,
  repositoryUrl
} from "@/lib/official-content";

export const metadata: Metadata = {
  title: "Recursos de acceso abierto",
  description:
    "Áreas de conocimiento y portales académicos de acceso abierto recomendados por la Biblioteca UAM.",
  alternates: { canonical: "/busqueda" }
};

export default function OpenAccessPage() {
  return (
    <PageShell
      eyebrow="Acceso abierto"
      title="Conocimiento que podés consultar libremente"
      description="Reconocé las áreas publicadas por Biblioteca y abrí su directorio oficial para consultar cada recurso."
      sectionLinks={discoverySectionLinks}
      variant="directory"
    >
      <PageSection
        eyebrow="Áreas de conocimiento"
        title="Empezá por tu disciplina"
        description="Estas son las categorías del directorio institucional; los enlaces específicos se consultan en la fuente oficial."
      >
        <LinkLedger
          label="Áreas de recursos de acceso abierto"
          items={openAccessAreas.map((area) => ({
            title: area,
            description:
              "Área temática incluida en el directorio de recursos de acceso abierto de la Biblioteca.",
            meta: "Acceso abierto"
          }))}
        />
      </PageSection>

      <Gateway
        eyebrow="Directorio oficial"
        title="Explorá los recursos de acceso abierto"
        description="La página administrada por Biblioteca reúne las herramientas y materiales de cada área de conocimiento."
        primary={{
          label: "Abrir acceso abierto",
          href: openAccessUrl,
          external: true
        }}
      />

      <Gateway
        eyebrow="Producción UAM"
        title="Explorá publicaciones institucionales"
        description="Consultá documentos académicos en el repositorio y revistas científicas publicadas por la Universidad Americana."
        primary={{
          label: "Abrí el repositorio",
          href: repositoryUrl,
          external: true
        }}
        secondary={{
          label: "Visitá las revistas UAM",
          href: journalsUrl,
          external: true
        }}
      />
    </PageShell>
  );
}
