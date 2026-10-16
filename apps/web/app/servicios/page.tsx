import type { Metadata } from "next";
import { apiData } from "@/lib/api";
import { libraryServices } from "@/lib/official-content";
import type { Service } from "@/lib/types";
import { ServicesExperience } from "./services-experience";
import type { ServiceEntry, ServiceGroup } from "./service-explorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Servicios",
  description:
    "Servicios y acompañamiento de la Biblioteca Pablo Antonio Cuadra para la comunidad UAM.",
  alternates: { canonical: "/servicios" }
};

function groupFor(meta: string): ServiceGroup {
  const normalized = meta.toLocaleLowerCase("es-NI");
  if (normalized.includes("espacio") || normalized.includes("sala")) return "spaces";
  if (
    normalized.includes("coleccion") ||
    normalized.includes("recurso") ||
    normalized.includes("publicacion")
  ) {
    return "information";
  }
  return "guidance";
}

export default async function ServicesPage() {
  const publishedServices = await apiData<Service[]>("/services").catch(() => []);
  const officialDestinations = new Set(libraryServices.map((service) => service.href));
  const services: ServiceEntry[] = [
    ...libraryServices.map((service) => ({
      ...service,
      group: groupFor(service.meta)
    })),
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
        action: "Conocé el servicio",
        group: groupFor(service.audience)
      }))
  ];

  return <ServicesExperience services={services} />;
}
