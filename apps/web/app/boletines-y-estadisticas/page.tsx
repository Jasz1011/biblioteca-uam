import type { Metadata } from "next";
import { BulletinsExperience } from "./bulletins-experience";

export const metadata: Metadata = {
  title: "Boletines y estadísticas",
  description:
    "Boletines bibliográficos y estadísticas mensuales de servicios de la Biblioteca Pablo Antonio Cuadra.",
  alternates: { canonical: "/boletines-y-estadisticas" }
};

export default function BulletinsPage() {
  return <BulletinsExperience />;
}
