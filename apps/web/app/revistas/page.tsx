import type { Metadata } from "next";
import {
  Gateway,
  PageSection,
  PageShell,
  ReadingBlock,
  ReadingColumns
} from "@/components/page-shell";
import { journalsUrl, researchSectionLinks } from "@/lib/official-content";

export const metadata: Metadata = {
  title: "Revistas UAM",
  description: "Acceso al Portal de Revistas de la Universidad Americana.",
  alternates: { canonical: "/revistas" }
};

export default function JournalsPage() {
  return (
    <PageShell
      eyebrow="Publicaciones académicas"
      title="Revistas UAM"
      description="Consultá los números y artículos que las revistas académicas de la Universidad Americana publican en su portal especializado."
      sectionLinks={researchSectionLinks}
      variant="directory"
    >
      <Gateway
        eyebrow="Sitio editorial externo"
        title="Portal de Revistas UAM"
        description="Cada revista organiza en el portal sus ediciones, artículos, información editorial y condiciones de publicación. La disponibilidad de contenido se consulta directamente allí."
        primary={{ label: "Visitar el Portal de Revistas", href: journalsUrl, external: true }}
        secondary={{ label: "Explorar otros recursos", href: "/recursos" }}
      />

      <PageSection
        eyebrow="Dentro del portal"
        title="Leé y reconocé cada publicación"
        description="El portal conserva el contexto editorial de los artículos, no solo el archivo de lectura."
      >
        <ReadingColumns>
          <ReadingBlock title="Números y artículos">
            <p>
              Navegá por revista y edición para consultar los textos que su equipo editorial ha
              puesto a disposición.
            </p>
          </ReadingBlock>
          <ReadingBlock title="Información editorial">
            <p>
              Revisá el alcance, las políticas y las indicaciones para autores publicadas por cada
              revista antes de enviar una contribución.
            </p>
          </ReadingBlock>
        </ReadingColumns>
      </PageSection>
    </PageShell>
  );
}
