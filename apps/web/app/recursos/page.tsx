import type { Metadata } from "next";
import { Gateway, LinkLedger, PageSection, PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import {
  catalogUrl,
  discoverySectionLinks,
  institutionalAccessUrl,
  journalsUrl,
  repositoryUrl
} from "@/lib/official-content";
import type { Resource } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Recursos",
  description: "Directorio verificado de recursos académicos de la Biblioteca UAM.",
  alternates: { canonical: "/recursos" }
};

export default async function ResourcesPage() {
  const resourceDirectory = [
    {
      title: "Catálogo bibliográfico",
      description:
        "Localizá libros y materiales disponibles en la colección física de la Biblioteca.",
      meta: "Colecciones",
      href: catalogUrl,
      action: "Abrí el catálogo",
      external: true
    },
    {
      title: "Repositorio institucional",
      description:
        "Consultá producción académica y documentos preservados por la Universidad Americana.",
      meta: "Acceso abierto",
      href: repositoryUrl,
      action: "Visitá el repositorio",
      external: true
    },
    {
      title: "Portal de Revistas UAM",
      description:
        "Explorá revistas científicas y archivos editoriales publicados por la Universidad.",
      meta: "Revistas",
      href: journalsUrl,
      action: "Leé las revistas",
      external: true
    },
    {
      title: "Bases de datos por suscripción",
      description: "Revisá los accesos académicos cuyos enlaces públicos fueron verificados.",
      meta: "Suscripción",
      href: "/material-bibliografico",
      action: "Explorá las bases"
    }
  ];
  const publishedResources = await apiData<Resource[]>("/resources").catch(() => []);
  const knownDestinations = new Set(resourceDirectory.map((resource) => resource.href));
  const resources = [
    ...resourceDirectory,
    ...publishedResources
      .filter(
        (resource) =>
          !resource.isDevelopmentSeed && !knownDestinations.has(`/recursos/${resource.slug}`)
      )
      .map((resource) => ({
        title: resource.title,
        description: resource.description,
        meta: resource.category,
        href: `/recursos/${resource.slug}`,
        action: "Conocé el recurso"
      }))
  ];

  return (
    <PageShell
      eyebrow="Descubrimiento"
      title="Recursos para cada forma de investigar"
      description="Entrá al catálogo, repositorio, revistas y bases académicas desde un directorio claro."
      image={{
        src: "/images/uam-library/estanterias.jpg",
        alt: "Colección bibliográfica en las estanterías de la Biblioteca UAM",
        width: 8207,
        height: 5471,
        caption: "Colecciones físicas y digitales"
      }}
      sectionLinks={discoverySectionLinks}
      variant="directory"
    >
      <PageSection
        eyebrow="Puntos de entrada"
        title="Elegí dónde comenzar"
        description="Cada destino indica qué vas a encontrar y si abre un portal externo."
      >
        <LinkLedger items={resources} label="Directorio de recursos académicos" />
      </PageSection>

      <Gateway
        eyebrow="Comunidad UAM"
        title="Acceso institucional"
        description="Ingresá desde el canal de Biblioteca cuando una colección requiera autenticación universitaria."
        primary={{
          label: "Abrí el acceso institucional",
          href: institutionalAccessUrl,
          external: true
        }}
        secondary={{ label: "Ver todas las bases", href: "/material-bibliografico" }}
      />
    </PageShell>
  );
}
