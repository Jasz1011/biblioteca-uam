import type { Metadata } from "next";
import {
  Article,
  Gateway,
  PageNote,
  PageSection,
  PageShell,
  ReadingBlock,
  ReadingColumns
} from "@/components/page-shell";
import { libraryRulesUrl, librarySectionLinks, officialModelUrl } from "@/lib/official-content";

export const metadata: Metadata = {
  title: "Modelo y reglamento",
  description: "Modelo de acompañamiento y acceso al reglamento oficial de la Biblioteca UAM.",
  alternates: { canonical: "/modelo-y-reglamento" }
};

export default function LibraryModelPage() {
  return (
    <PageShell
      eyebrow="Biblioteca Pablo Antonio Cuadra"
      title="Modelo y reglamento"
      description="El modelo conecta el aprendizaje activo con habilidades informacionales, acceso a recursos y acompañamiento durante la formación académica."
      sectionLinks={librarySectionLinks}
      variant="article"
    >
      <PageSection
        eyebrow="Modelo de Biblioteca"
        title="Síntesis del modelo publicado"
        description="Una versión de lectura del enfoque constructivista descrito por la Biblioteca UAM."
      >
        <Article>
          <p>
            La Biblioteca acompaña a sus usuarios en el desarrollo de habilidades para localizar,
            evaluar, organizar y utilizar información. Los programas de alfabetización informacional
            y los entornos tecnológicos apoyan ese proceso a lo largo de la vida universitaria.
          </p>
          <p>
            El acceso a servicios y recursos no se entiende como una entrega aislada: forma parte de
            la gestión del conocimiento y de una experiencia educativa en la que cada persona
            construye activamente su aprendizaje.
          </p>
        </Article>
      </PageSection>

      <PageSection
        eyebrow="Principios"
        title="Acompañar y facilitar"
        description="Dos responsabilidades que atraviesan el modelo institucional."
      >
        <ReadingColumns>
          <ReadingBlock title="Habilidades informacionales">
            <p>
              Orientación para que la comunidad pueda buscar con criterio, reconocer fuentes
              pertinentes y utilizar la información de manera responsable.
            </p>
          </ReadingBlock>
          <ReadingBlock title="Acceso y experiencia">
            <p>
              Recursos, espacios y servicios organizados para responder a las necesidades de
              aprendizaje, docencia e investigación de la comunidad universitaria.
            </p>
          </ReadingBlock>
        </ReadingColumns>
      </PageSection>

      <Gateway
        eyebrow="Documento institucional"
        title="Reglamento de Biblioteca"
        description="El reglamento establece las normas de uso y cuidado de la bibliografía, el mobiliario y los equipos de la Biblioteca Pablo Antonio Cuadra."
        primary={{
          label: "Abrir reglamento oficial",
          href: libraryRulesUrl,
          external: true
        }}
        secondary={{ label: "Consultá tus dudas", href: "/preguntas-frecuentes" }}
      />

      <PageNote title="Documento externo">
        <p>
          El PDF se abre desde el sitio oficial de Biblioteca UAM. Para confirmar una condición
          específica de uso, comunicate con el equipo de Biblioteca. También podés consultar la{" "}
          <a href={officialModelUrl} target="_blank" rel="noopener noreferrer">
            publicación institucional del modelo
            <span className="sr-only"> (se abre en una pestaña nueva)</span>
          </a>
          .
        </p>
      </PageNote>
    </PageShell>
  );
}
