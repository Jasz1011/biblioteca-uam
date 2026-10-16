import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Biblioteca UAM",
    short_name: "Biblioteca UAM",
    description: "Portal digital de la Biblioteca Pablo Antonio Cuadra",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#009ba8",
    lang: "es"
  };
}
