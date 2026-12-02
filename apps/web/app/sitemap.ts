import type { MetadataRoute } from "next";

const routes = [
  "",
  "/biblioteca",
  "/modelo-y-reglamento",
  "/capacitaciones-y-talleres",
  "/busqueda",
  "/material-bibliografico",
  "/bibliouam",
  "/boletines-y-estadisticas",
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
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.7
  }));
}
