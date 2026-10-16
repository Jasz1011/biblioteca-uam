import type { Metadata } from "next";
import {
  Gateway,
  PageNote,
  PageSection,
  PageShell,
  ReadingBlock,
  ReadingColumns
} from "@/components/page-shell";
import { libraryHours, librarySectionLinks, officialLibraryUrl } from "@/lib/official-content";

export const metadata: Metadata = {
  title: "Contacto y horarios",
  description: "Dirección, PBX y horarios públicos de la Biblioteca Pablo Antonio Cuadra.",
  alternates: { canonical: "/contacto" }
};

export default function ContactPage() {
  return (
    <PageShell
      eyebrow="Biblioteca Pablo Antonio Cuadra"
      title="Contacto y horarios"
      description="Datos públicos para ubicar la Biblioteca en el campus de la Universidad Americana y comunicarse por la central telefónica."
      sectionLinks={librarySectionLinks}
      variant="directory"
    >
      <PageSection
        eyebrow="Ubicación y teléfono"
        title="Cómo encontrarnos"
        description="La dirección y el PBX corresponden a la Universidad Americana en Managua."
      >
        <ReadingColumns>
          <ReadingBlock title="Campus UAM">
            <p>
              Costado noroeste Camino de Oriente
              <br />
              Managua, Nicaragua
            </p>
          </ReadingBlock>
          <ReadingBlock title="PBX institucional">
            <p>
              <a href="tel:+50522783800">+(505) 2278-3800</a>
            </p>
          </ReadingBlock>
        </ReadingColumns>
      </PageSection>

      <PageSection
        eyebrow="Atención presencial"
        title="Horario de Biblioteca"
        description="Horario publicado para la atención regular."
      >
        <ReadingColumns>
          <ReadingBlock title="Entre semana">
            <ul>
              {libraryHours.slice(0, 2).map((schedule) => (
                <li key={schedule}>{schedule}</li>
              ))}
            </ul>
          </ReadingBlock>
          <ReadingBlock title="Sábado">
            <ul>
              {libraryHours.slice(2).map((schedule) => (
                <li key={schedule}>{schedule}</li>
              ))}
            </ul>
          </ReadingBlock>
        </ReadingColumns>
      </PageSection>

      <Gateway
        eyebrow="Fuente institucional"
        title="Sitio oficial de Biblioteca"
        description="Consultá el sitio institucional para acceder a sus recursos y comunicaciones públicas."
        primary={{ label: "Visitar Biblioteca UAM", href: officialLibraryUrl, external: true }}
        secondary={{ label: "Preguntas frecuentes", href: "/preguntas-frecuentes" }}
      />

      <PageNote title="Cambios de horario">
        <p>
          La atención puede variar durante feriados o actividades institucionales. Confirmá el
          horario por el PBX antes de una visita en esas fechas.
        </p>
      </PageNote>
    </PageShell>
  );
}
