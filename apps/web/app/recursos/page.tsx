import type { Metadata } from "next";
import { apiData } from "@/lib/api";
import { catalogUrl, journalsUrl, protectedRepositoryPath } from "@/lib/official-content";
import type { Resource } from "@/lib/types";
import { ResourcesExperience, type ResourceEntry } from "./resources-experience";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Recursos",
  description: "Directorio verificado de recursos académicos de la Biblioteca UAM.",
  alternates: { canonical: "/recursos" }
};

const primaryResources: ResourceEntry[] = [
  {
    id: "catalog",
    prompt: "Necesito un libro",
    title: "Catálogo bibliográfico",
    description:
      "Localizá libros y materiales disponibles en la colección física de la Biblioteca.",
    detail: "Colecciones físicas",
    href: catalogUrl,
    action: "Buscar en el catálogo",
    external: true,
    kind: "book"
  },
  {
    id: "repository",
    prompt: "Busco una tesis",
    title: "Repositorio institucional",
    description:
      "Consultá producción académica y documentos preservados por la Universidad Americana.",
    detail: "Producción UAM · acceso institucional",
    href: protectedRepositoryPath,
    action: "Acceder al repositorio",
    external: true,
    protected: true,
    kind: "thesis"
  },
  {
    id: "journals",
    prompt: "Quiero leer revistas",
    title: "Portal de Revistas UAM",
    description:
      "Explorá revistas científicas y archivos editoriales publicados por la Universidad.",
    detail: "Investigación y divulgación",
    href: journalsUrl,
    action: "Leer las revistas",
    external: true,
    kind: "journal"
  },
  {
    id: "databases",
    prompt: "Investigo un tema",
    title: "Bases de datos académicas",
    description:
      "Accedé a libros electrónicos, artículos y colecciones especializadas disponibles para la comunidad UAM.",
    detail: "Recursos por suscripción",
    href: "/material-bibliografico",
    action: "Ver todas las bases",
    external: false,
    kind: "database"
  }
];

export default async function ResourcesPage() {
  const publishedResources = await apiData<Resource[]>("/resources").catch(() => []);
  const primaryTitles = new Set(primaryResources.map((resource) => resource.title.toLowerCase()));
  const additionalResources = publishedResources
    .filter(
      (resource) =>
        !resource.isDevelopmentSeed && !primaryTitles.has(resource.title.trim().toLowerCase())
    )
    .map((resource) => ({
      title: resource.title,
      description: resource.description,
      meta: resource.category,
      href: `/recursos/${resource.slug}`
    }));

  return (
    <ResourcesExperience
      primaryResources={primaryResources}
      additionalResources={additionalResources}
    />
  );
}
