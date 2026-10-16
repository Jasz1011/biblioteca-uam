import type { Metadata } from "next";
import { Gateway, LinkLedger, PageSection, PageShell } from "@/components/page-shell";
import { bulletinPeriods, discoverySectionLinks } from "@/lib/official-content";

const officialArchiveUrl = "https://biblioteca.uam.edu.ni/boletines-y-estadisticas/";

export const metadata: Metadata = {
  title: "Boletines y estadísticas",
  description: "Archivo de boletines bibliográficos y estadísticas publicadas por Biblioteca UAM.",
  alternates: { canonical: "/boletines-y-estadisticas" }
};

const bulletins = bulletinPeriods.map((period) => ({
  meta: period.includes("2024") ? "2024" : period.includes("2023") ? "2023" : "2022",
  title: `Boletín bibliográfico · ${period}`,
  description: "Novedades y materiales incorporados a la colección durante el período.",
  href: officialArchiveUrl,
  action: "Abrir archivo oficial",
  external: true
}));

export default function BulletinsPage() {
  return (
    <PageShell
      eyebrow="Publicaciones de Biblioteca"
      title="Boletines y estadísticas"
      description="Consultá el archivo bibliográfico publicado por la Biblioteca y accedé a las estadísticas disponibles en su sitio oficial."
      sectionLinks={discoverySectionLinks}
      variant="directory"
    >
      <PageSection
        eyebrow="Archivo bibliográfico"
        title="Boletines publicados"
        description="Períodos que aparecen en el archivo institucional de Biblioteca UAM."
      >
        <LinkLedger items={bulletins} label="Archivo de boletines bibliográficos" />
      </PageSection>

      <Gateway
        eyebrow="Consulta institucional"
        title="Estadísticas de Biblioteca"
        description="La Biblioteca publica las estadísticas mensuales disponibles junto al archivo de boletines. Revisá el espacio oficial para consultar cada documento en su contexto."
        primary={{
          label: "Ver boletines y estadísticas",
          href: officialArchiveUrl,
          external: true
        }}
        secondary={{ label: "Explorar otros recursos", href: "/recursos" }}
      />
    </PageShell>
  );
}
