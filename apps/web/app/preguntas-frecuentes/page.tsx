import type { Metadata } from "next";
import { Gateway, PageSection, PageShell, QuestionList } from "@/components/page-shell";
import { librarySectionLinks, verifiedFaqs } from "@/lib/official-content";

export const metadata: Metadata = {
  title: "Preguntas frecuentes",
  description: "Respuestas verificadas sobre servicios y recursos de la Biblioteca UAM.",
  alternates: { canonical: "/preguntas-frecuentes" }
};

const categories = Array.from(new Set(verifiedFaqs.map((item) => item.category)));

export default function FaqPage() {
  return (
    <PageShell
      eyebrow="Ayuda"
      title="Respuestas para usar mejor la Biblioteca"
      description="Consultá información sobre servicios, préstamos, recursos digitales y donaciones."
      sectionLinks={librarySectionLinks}
      variant="directory"
    >
      {categories.map((category) => {
        const questions = verifiedFaqs.filter((item) => item.category === category);

        return (
          <PageSection
            key={category}
            eyebrow="Preguntas frecuentes"
            title={category}
            description={`${questions.length} ${questions.length === 1 ? "respuesta disponible" : "respuestas disponibles"}.`}
          >
            <QuestionList label={`Preguntas sobre ${category}`} items={questions} />
          </PageSection>
        );
      })}

      <Gateway
        eyebrow="Atención personal"
        title="¿Tu pregunta necesita contexto?"
        description="Contactá al equipo de Biblioteca para recibir orientación sobre tu caso."
        primary={{ label: "Contactá a la Biblioteca", href: "/contacto" }}
        secondary={{ label: "Explorá los servicios", href: "/servicios" }}
      />
    </PageShell>
  );
}
