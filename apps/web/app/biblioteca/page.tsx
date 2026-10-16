import type { Metadata } from "next";
import { BibliotecaExperience } from "./biblioteca-experience";

export const metadata: Metadata = {
  title: "Biblioteca Pablo Antonio Cuadra",
  description: "Conocé la misión, visión y propósito de la Biblioteca de la Universidad Americana.",
  alternates: { canonical: "/biblioteca" }
};

export default function BibliotecaPage() {
  return <BibliotecaExperience />;
}
