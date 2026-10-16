import type { Metadata } from "next";
import { Gateway, PageSection, PageShell, QuestionList } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import { librarySectionLinks, verifiedFaqs } from "@/lib/official-content";
import type { Faq } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Preguntas frecuentes",
  description: "Respuestas verificadas sobre servicios y recursos de la Biblioteca UAM.",
  alternates: { canonical: "/preguntas-frecuentes" }
};

export default async function FaqPage() {
  const publishedFaqs = await apiData<Faq[]>("/faq").catch(() => []);
  const questions = [
    ...publishedFaqs
      .filter((item) => !item.isDevelopmentSeed)
      .map((item) => ({ ...item, anchorId: `faq-${item.id}` })),
    ...verifiedFaqs
  ];
  const categories = Array.from(new Set(questions.map((item) => item.category)));

  return (
    <PageShell
      eyebrow="Ayuda"
      title="Respuestas para usar mejor la Biblioteca"
      description="Consultá información sobre servicios, préstamos, recursos digitales y donaciones."
      sectionLinks={librarySectionLinks}
      variant="directory"
    >
      {categories.map((category) => {
        const categoryQuestions = questions.filter((item) => item.category === category);

        return (
          <PageSection
            key={category}
            eyebrow="Preguntas frecuentes"
            title={category}
            description={`${categoryQuestions.length} ${categoryQuestions.length === 1 ? "respuesta disponible" : "respuestas disponibles"}.`}
          >
            <QuestionList label={`Preguntas sobre ${category}`} items={categoryQuestions} />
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
