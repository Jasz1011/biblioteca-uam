import type { Metadata } from "next";
import { Gateway, LinkLedger, PageSection, PageShell } from "@/components/page-shell";
import {
  biblioDriveCollections,
  discoverySectionLinks,
  officialLibraryUrl
} from "@/lib/official-content";

export const metadata: Metadata = {
  title: "BiblioDrive",
  description: "Acceso organizado a libros, guías temáticas y tesis publicadas en BiblioDrive UAM.",
  alternates: { canonical: "/bibliodrive" }
};

const collections = biblioDriveCollections.map((collection) => ({
  ...collection,
  meta: "Colección",
  href: "https://biblioteca.uam.edu.ni/bibliodrive/",
  action: "Explorá en BiblioDrive",
  external: true
}));

export default function BiblioDrivePage() {
  return (
    <PageShell
      eyebrow="Colecciones organizadas"
      title="BiblioDrive"
      description="Un acceso de Biblioteca UAM a selecciones de libros, guías temáticas y trabajos académicos organizados por áreas."
      sectionLinks={discoverySectionLinks}
      variant="directory"
    >
      <PageSection
        eyebrow="Qué encontrás"
        title="Colecciones para explorar"
        description="Los accesos específicos se mantienen en el espacio oficial para evitar enlaces desactualizados."
      >
        <LinkLedger items={collections} label="Colecciones disponibles en BiblioDrive" />
      </PageSection>

      <Gateway
        eyebrow="Sitio oficial"
        title="Abrí BiblioDrive"
        description="Explorá las colecciones y sus accesos desde la página administrada por la Biblioteca Pablo Antonio Cuadra."
        primary={{
          label: "Ir a BiblioDrive",
          href: "https://biblioteca.uam.edu.ni/bibliodrive/",
          external: true
        }}
        secondary={{ label: "Volver a Biblioteca UAM", href: officialLibraryUrl, external: true }}
      />
    </PageShell>
  );
}
