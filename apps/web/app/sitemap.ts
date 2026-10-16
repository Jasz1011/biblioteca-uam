import type { MetadataRoute } from "next";

const routes = [
  "",
  "/biblioteca",
  "/modelo-y-reglamento",
  "/servicios",
  "/capacitaciones-y-talleres",
  "/recursos",
  "/busqueda",
  "/material-bibliografico",
  "/bibliodrive",
  "/boletines-y-estadisticas",
  "/catalogo",
  "/tesis",
  "/revistas",
  "/noticias",
  "/eventos",
  "/preguntas-frecuentes",
  "/buscar",
  "/contacto",
  "/accesibilidad"
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return routes.map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date("2026-08-21"),
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.7
  }));
}
