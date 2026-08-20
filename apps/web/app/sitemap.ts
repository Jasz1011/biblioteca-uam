import type { MetadataRoute } from "next";

const routes = [
  "",
  "/biblioteca",
  "/servicios",
  "/recursos",
  "/catalogo",
  "/tesis",
  "/revistas",
  "/noticias",
  "/eventos",
  "/preguntas-frecuentes",
  "/buscar",
  "/contacto",
  "/accesibilidad",
  "/privacidad"
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return routes.map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date("2026-08-19"),
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.7
  }));
}
