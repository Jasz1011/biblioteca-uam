import type { Metadata } from "next";
import { LinkLedger, PageSection, PageShell } from "@/components/page-shell";
import { discoverySectionLinks, officialLibraryUrl } from "@/lib/official-content";

export const metadata: Metadata = {
  title: "Material bibliográfico",
  description: "Guías de usuario y tutoriales de la Biblioteca UAM.",
  alternates: { canonical: "/material-bibliografico" }
};

const guideFolder = `${officialLibraryUrl}wp-content/uploads/2024/10/`;
const guides = [
  ["Vlex", "manual-de-uso-vLex-2019-2-3.pdf"],
  ["DIGITALIA", "guia_de_uso_digitalia_hispanica.pdf"],
  ["eLibro – registro", "eLibro-Manual-de-usuario-23.pdf"],
  ["eLibro – descarga", "eLibro-Manual-de-aplicacion-23.pdf"],
  ["EBSCOHOST", "EBSCOhost-guia-de-uso-.pdf"],
  ["ebooks 7/24", "Como-funciona-eBooks7-24-McGrawHill-2.pdf"],
  ["Access Medicina", "2021-Tutorial-Access-Medicina.pdf"]
] as const;

// Videos publicados en la sección oficial, con títulos del canal de UAM.
const tutorials = [
  [
    "¿Cómo acceder a las bases de datos por suscripción? - Biblioteca Pablo Antonio Cuadra, UAM",
    "8FuXHiOmVA0"
  ],
  ["Tutorial Inscripción en el CLASS", "kSyMvX63708"],
  ["Explorá el repositorio institucional de la Universidad Americana", "dKbHgwP0xXU"]
] as const;

export default function BibliographicMaterialPage() {
  return (
    <PageShell
      title="Material bibliográfico"
      description="Guías de usuario y tutoriales publicados por la Biblioteca."
      sectionLinks={discoverySectionLinks}
      variant="directory"
    >
      <PageSection title="Guía de usuarios">
        <LinkLedger
          label="Guías de usuario"
          items={guides.map(([title, file]) => ({
            title,
            description: "Biblioteca UAM",
            meta: "PDF",
            href: guideFolder + file,
            action: `Abrir guía de ${title}`,
            external: true
          }))}
        />
      </PageSection>

      <PageSection title="Tutoriales de Biblioteca UAM">
        <LinkLedger
          label="Tutoriales de Biblioteca UAM"
          items={tutorials.map(([title, id]) => ({
            title,
            description: "Universidad Americana UAM",
            meta: "YouTube",
            href: `https://www.youtube.com/watch?v=${id}`,
            action: "Ver en YouTube",
            external: true
          }))}
        />
      </PageSection>
    </PageShell>
  );
}
