import type { Metadata } from "next";
import {
  Gateway,
  LinkLedger,
  PageSection,
  PageShell,
  ReadingBlock,
  ReadingColumns
} from "@/components/page-shell";
import { librarySectionLinks, officialAboutUrl } from "@/lib/official-content";

export const metadata: Metadata = {
  title: "Biblioteca Pablo Antonio Cuadra",
  description: "Conocé la misión, visión y propósito de la Biblioteca de la Universidad Americana.",
  alternates: { canonical: "/biblioteca" }
};

const waysToUseTheLibrary = [
  {
    meta: "Estudio",
    title: "Colecciones y espacios",
    description:
      "Consultá material físico, utilizá espacios de lectura y coordiná el uso de la sala Rubén Darío.",
    href: "/servicios",
    action: "Conocé los servicios"
  },
  {
    meta: "Investigación",
    title: "Información científica",
    description:
      "Explorá el catálogo, las bases académicas, el repositorio institucional y las revistas UAM.",
    href: "/recursos",
    action: "Explorá los recursos"
  },
  {
    meta: "Acompañamiento",
    title: "Formación y asesoría",
    description:
      "Solicitá orientación para buscar información, trabajar con Normas APA y usar gestores bibliográficos.",
    href: "/capacitaciones-y-talleres",
    action: "Mirá las capacitaciones"
  }
];

export default function BibliotecaPage() {
  return (
    <PageShell
      eyebrow="Sobre nosotros"
      title="Biblioteca Pablo Antonio Cuadra"
      description="Un espacio de la Universidad Americana para acceder a información, estudiar, investigar y construir conocimiento con acompañamiento."
      image={{
        src: "/images/uam-library/estanterias-4.jpg",
        alt: "Estudiante leyendo junto a las estanterías de la Biblioteca UAM",
        width: 7976,
        height: 5317,
        caption: "Biblioteca de la Universidad Americana"
      }}
      sectionLinks={librarySectionLinks}
    >
      <PageSection
        eyebrow="Síntesis institucional"
        title="Propósito y horizonte"
        description="Una lectura breve de la misión y visión publicadas por la Biblioteca."
      >
        <ReadingColumns>
          <ReadingBlock title="Misión — resumen">
            <p>
              Facilitar el acceso, la conservación y la difusión de información científica para
              apoyar el aprendizaje, la docencia, la investigación y la formación continua de la
              comunidad UAM.
            </p>
          </ReadingBlock>
          <ReadingBlock title="Visión — resumen">
            <p>
              Brindar información de calidad, ambientes para el estudio individual y colaborativo, y
              servicios tecnológicos que acompañen la construcción de aprendizajes.
            </p>
          </ReadingBlock>
        </ReadingColumns>
      </PageSection>

      <PageSection
        eyebrow="En la Biblioteca"
        title="Distintas formas de avanzar"
        description="Elegí el punto de entrada que corresponde a lo que necesitás hacer."
      >
        <LinkLedger items={waysToUseTheLibrary} label="Formas de utilizar la Biblioteca" />
      </PageSection>

      <Gateway
        eyebrow="Cómo trabajamos"
        title="Modelo y reglamento"
        description="Conocé el enfoque de acompañamiento de la Biblioteca y consultá el documento oficial que orienta el uso responsable de colecciones, mobiliario y equipos."
        primary={{ label: "Conocé el modelo", href: "/modelo-y-reglamento" }}
        secondary={{
          label: "Leer misión y visión oficiales",
          href: officialAboutUrl,
          external: true
        }}
      />
    </PageShell>
  );
}
