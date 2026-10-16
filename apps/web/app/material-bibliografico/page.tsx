import type { Metadata } from "next";
import { Gateway, LinkLedger, PageSection, PageShell } from "@/components/page-shell";
import { catalogUrl, discoverySectionLinks, subscriptionDatabases } from "@/lib/official-content";

export const metadata: Metadata = {
  title: "Material bibliográfico",
  description: "Bases de datos académicas por suscripción disponibles para la comunidad UAM.",
  alternates: { canonical: "/material-bibliografico" }
};

export default function BibliographicMaterialPage() {
  return (
    <PageShell
      eyebrow="Colecciones digitales"
      title="Bases de datos para profundizar tu investigación"
      description="Compará cada colección por área y entrá directamente a su sitio oficial."
      sectionLinks={discoverySectionLinks}
      variant="directory"
    >
      <PageSection
        eyebrow="Suscripciones"
        title="Accesos públicos confirmados"
        description="Se muestran los proveedores con enlace público verificado. La disponibilidad y el inventario vigente se confirman con Biblioteca."
      >
        <LinkLedger
          label="Bases de datos académicas por suscripción"
          items={subscriptionDatabases.map((database) => ({
            title: database.name,
            description: database.description,
            meta: database.area,
            href: `/api/access/resources/${database.id}`,
            action: `Ingresá a ${database.name}`,
            external: false
          }))}
        />
      </PageSection>

      <Gateway
        eyebrow="Comunidad UAM"
        title="¿La base solicita acceso?"
        description="Usá el ingreso institucional de Biblioteca. Para localizar libros y materiales físicos, consultá el catálogo bibliográfico."
        primary={{
          label: "Ingresá con acceso institucional",
          href: "/api/auth/login?returnTo=/material-bibliografico"
        }}
        secondary={{
          label: "Abrí el catálogo",
          href: catalogUrl,
          external: true
        }}
      />
    </PageShell>
  );
}
