import type { Metadata } from "next";
import { Accordion, EmptyState, ErrorState } from "@biblioteca-uam/ui";
import { PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import type { Faq } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Preguntas frecuentes",
  description: "Respuestas sobre acceso, servicios y recursos de la Biblioteca UAM.",
  alternates: { canonical: "/preguntas-frecuentes" }
};
export default async function FaqPage() {
  try {
    const items = await apiData<Faq[]>("/faq");
    return (
      <PageShell
        eyebrow="Ayuda"
        title="Respuestas claras para seguir avanzando"
        description="Información sobre acceso, recursos y seguridad en la nueva plataforma."
      >
        {items.length ? (
          <div className="faq-list">
            <Accordion
              items={items.map((item) => ({
                title: item.question,
                content: (
                  <>
                    <span className="ui-eyebrow">{item.category}</span>
                    <p>{item.answer}</p>
                  </>
                )
              }))}
            />
          </div>
        ) : (
          <EmptyState title="No hay preguntas publicadas">
            Si necesitás ayuda, escribinos o visitá la biblioteca.
          </EmptyState>
        )}
      </PageShell>
    );
  } catch {
    return (
      <PageShell title="Preguntas frecuentes" description="Ayuda">
        <ErrorState>No fue posible cargar las respuestas.</ErrorState>
      </PageShell>
    );
  }
}
