import type { Metadata } from "next";
import {
  Gateway,
  PageSection,
  PageShell,
  ReadingBlock,
  ReadingColumns
} from "@/components/page-shell";
import { catalogUrl, researchSectionLinks } from "@/lib/official-content";

export const metadata: Metadata = {
  title: "Catálogo bibliográfico",
  description: "Acceso al catálogo oficial de la Biblioteca Pablo Antonio Cuadra.",
  alternates: { canonical: "/catalogo" }
};

export default function CatalogPage() {
  return (
    <PageShell
      eyebrow="Colección bibliográfica"
      title="Catálogo bibliográfico"
      description="Localizá libros y otros materiales de la Biblioteca Pablo Antonio Cuadra por título, autor o tema."
      sectionLinks={researchSectionLinks}
      variant="directory"
    >
      <Gateway
        eyebrow="Consulta oficial"
        title="Abrí el catálogo"
        description="La búsqueda se realiza en el sistema especializado de la Biblioteca. Allí podés consultar los datos de cada registro y la información publicada para localizar el material."
        primary={{ label: "Consultar el catálogo", href: catalogUrl, external: true }}
        secondary={{ label: "Necesito orientación", href: "/contacto" }}
      />

      <PageSection
        eyebrow="Para buscar"
        title="Dos formas de precisar el resultado"
        description="Empezá con el dato más claro que tengás y ajustá la consulta en el catálogo."
      >
        <ReadingColumns>
          <ReadingBlock title="Si conocés la obra">
            <p>
              Escribí el título o el apellido del autor. Probá una parte significativa del título si
              no recordás el nombre completo.
            </p>
          </ReadingBlock>
          <ReadingBlock title="Si explorás un tema">
            <p>
              Utilizá palabras concretas de la disciplina y revisá los datos del registro para
              identificar la edición y ubicación que necesitás.
            </p>
          </ReadingBlock>
        </ReadingColumns>
      </PageSection>
    </PageShell>
  );
}
