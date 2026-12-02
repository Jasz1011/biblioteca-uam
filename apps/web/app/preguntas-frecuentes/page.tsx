import type { Metadata } from "next";
import { ErrorState } from "@biblioteca-uam/ui";
import { Gateway, PageSection, PageShell, QuestionList } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import { libraryRulesUrl, librarySectionLinks, verifiedFaqs } from "@/lib/official-content";
import type { Faq } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Preguntas frecuentes",
  description: "Preguntas sobre los servicios y recursos de la Biblioteca UAM.",
  alternates: { canonical: "/preguntas-frecuentes" }
};

export default async function FaqPage() {
  const publishedFaqs = await apiData<Faq[]>("/faq").catch(() => null);
  const questions = [
    ...(publishedFaqs ?? [])
      .filter((item) => !item.isDevelopmentSeed)
      .map((item) => ({ ...item, anchorId: `faq-${item.id}` })),
    ...verifiedFaqs
  ];
  const categories = Array.from(new Set(questions.map((item) => item.category)));

  return (
    <PageShell
      eyebrow="Ayuda"
      title="Preguntas frecuentes"
      description="Consultá información sobre servicios, préstamos, recursos digitales y donaciones."
      sectionLinks={librarySectionLinks}
      variant="directory"
    >
      {publishedFaqs === null ? (
        <ErrorState title="No pudimos cargar las preguntas publicadas en el portal">
          Las consultas de referencia siguen disponibles abajo. Volvé a cargar la página para
          reintentar.
        </ErrorState>
      ) : null}
      {categories.map((category) => {
        const categoryQuestions = questions.filter((item) => item.category === category);

        return (
          <PageSection key={category} title={category}>
            <QuestionList label={`Preguntas sobre ${category}`} items={categoryQuestions} />
          </PageSection>
        );
      })}

      <Gateway
        eyebrow="Atención personal"
        title="¿Tu pregunta necesita contexto?"
        description="Contactá al equipo de Biblioteca para recibir orientación sobre tu caso."
        primary={{ label: "Contactá a la Biblioteca", href: "/contacto" }}
        secondary={{
          label: "Reglamento de Biblioteca (PDF, UAM)",
          href: libraryRulesUrl,
          external: true
        }}
      />
    </PageShell>
  );
}
