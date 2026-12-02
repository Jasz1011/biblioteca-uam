import type { Metadata } from "next";
import { OpenAccessAtlas } from "./open-access-atlas";

export const metadata: Metadata = {
  title: "Bases de datos en acceso abierto",
  description:
    "Espacio de bases de datos en acceso abierto de la Biblioteca Pablo Antonio Cuadra organizadas por área del conocimiento.",
  alternates: { canonical: "/busqueda" }
};

export default function OpenAccessPage() {
  return <OpenAccessAtlas />;
}
