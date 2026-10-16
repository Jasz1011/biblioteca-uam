import type { Metadata } from "next";
import { Gateway, LinkLedger, PageSection, PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import { libraryServices, serviceSectionLinks, suggestionsFormUrl } from "@/lib/official-content";
import type { Service } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Servicios",
  description:
    "Servicios y acompañamiento de la Biblioteca Pablo Antonio Cuadra para la comunidad UAM.",
  alternates: { canonical: "/servicios" }
};

export default async function ServicesPage() {
  const publishedServices = await apiData<Service[]>("/services").catch(() => []);
  const officialDestinations = new Set(libraryServices.map((service) => service.href));
  const services = [
    ...libraryServices,
    ...publishedServices
      .filter(
        (service) =>
          !service.isDevelopmentSeed &&
          !officialDestinations.has(
            `/servicios/${service.slug}` as (typeof libraryServices)[number]["href"]
          )
      )
      .map((service) => ({
        title: service.name,
        description: service.summary,
        meta: service.audience,
        href: `/servicios/${service.slug}`,
        action: "Conocé el servicio"
      }))
  ];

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
        <LinkLedger items={services} label="Servicios de la Biblioteca" />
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
