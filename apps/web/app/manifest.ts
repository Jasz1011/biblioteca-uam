import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Biblioteca UAM",
    short_name: "Biblioteca UAM",
    description: "Portal digital de la Biblioteca Pablo Antonio Cuadra",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f5ef",
    theme_color: "#0b2f4f",
    lang: "es"
  };
}
