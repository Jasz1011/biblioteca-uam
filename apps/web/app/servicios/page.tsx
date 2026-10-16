import type { Metadata } from "next";
import { Gateway, LinkLedger, PageSection, PageShell } from "@/components/page-shell";
import { libraryServices, serviceSectionLinks, suggestionsFormUrl } from "@/lib/official-content";

export const metadata: Metadata = {
  title: "Servicios",
  description:
    "Servicios y acompañamiento de la Biblioteca Pablo Antonio Cuadra para la comunidad UAM.",
  alternates: { canonical: "/servicios" }
};

export default function ServicesPage() {
  return (
    <PageShell
      eyebrow="Acompañamiento"
      title="Servicios para estudiar, investigar y crear"
      description="Encontrá orientación, espacios, formación y recursos para avanzar en tu trabajo académico."
      image={{
        src: "/images/uam-library/estudiantes-biblioteca.jpg",
        alt: "Estudiantes de la UAM trabajando juntos en la Biblioteca",
        width: 1248,
        height: 624,
        caption: "Acompañamiento para la comunidad UAM"
      }}
      sectionLinks={serviceSectionLinks}
      variant="directory"
    >
      <PageSection
        eyebrow="Directorio"
        title="Elegí el apoyo que necesitás"
        description="Cada acceso explica el servicio y te lleva al canal correspondiente."
      >
        <LinkLedger
          items={libraryServices.map((service) => ({ ...service }))}
          label="Servicios de la Biblioteca"
        />
      </PageSection>

      <Gateway
        eyebrow="Sugerencias bibliográficas"
        title="Ayudanos a ampliar la colección"
        description="Proponé libros, recursos digitales u otras obras para que la Biblioteca evalúe su incorporación."
        primary={{
          label: "Sugerí una obra",
          href: suggestionsFormUrl,
          external: true
        }}
        secondary={{ label: "Hablá con Biblioteca", href: "/contacto" }}
      />
    </PageShell>
  );
}
