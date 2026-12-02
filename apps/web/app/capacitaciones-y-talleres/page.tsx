import type { Metadata } from "next";
import { Gateway, PageSection, PageShell, Article } from "@/components/page-shell";
import { librarySectionLinks, trainingFormUrl } from "@/lib/official-content";

export const metadata: Metadata = {
  title: "Capacitaciones y talleres",
  description: "Capacitaciones de la Biblioteca Pablo Antonio Cuadra.",
  alternates: { canonical: "/capacitaciones-y-talleres" }
};

export default function TrainingPage() {
  return (
    <PageShell
      title="Capacitaciones y talleres"
      description="Solicitá una capacitación de la Biblioteca Pablo Antonio Cuadra."
      image={{
        src: "/images/uam-library/estudiantes-biblioteca.jpg",
        alt: "Estudiantes en la Biblioteca UAM",
        width: 1248,
        height: 624
      }}
      sectionLinks={librarySectionLinks}
      variant="article"
    >
      <PageSection title="Temas de capacitación">
        <Article>
          <ul>
            <li>Bases de datos por suscripción</li>
            <li>Normas APA</li>
            <li>Gestores bibliográficos</li>
          </ul>
        </Article>
      </PageSection>
      <Gateway
        title="Solicitud de capacitación"
        description="El enlace abre el formulario HELPDESK de Biblioteca UAM."
        primary={{ label: "Abrir Microsoft Forms", href: trainingFormUrl, external: true }}
      />
    </PageShell>
  );
}
