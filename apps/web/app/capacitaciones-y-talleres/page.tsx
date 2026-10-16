import type { Metadata } from "next";
import { Gateway, PageShell, ReadingBlock, ReadingColumns } from "@/components/page-shell";
import { serviceDetails, serviceSectionLinks } from "@/lib/official-content";

const training = serviceDetails["formacion-de-usuarios"];

export const metadata: Metadata = {
  title: training.name,
  description: training.summary,
  alternates: { canonical: "/capacitaciones-y-talleres" }
};

export default function TrainingPage() {
  return (
    <PageShell
      eyebrow={training.eyebrow}
      title={training.name}
      description={training.summary}
      image={training.image}
      sectionLinks={serviceSectionLinks}
      variant="article"
    >
      <ReadingColumns>
        <ReadingBlock title="Aprendé con acompañamiento">
          <p>{training.body}</p>
        </ReadingBlock>

        <ReadingBlock title="Herramientas para tu trabajo académico">
          <p>
            Las jornadas fortalecen el uso de bases académicas, Normas APA y gestores
            bibliográficos.
          </p>
          <p>La Biblioteca ofrece modalidades presenciales y virtuales.</p>
        </ReadingBlock>
      </ReadingColumns>

      <Gateway
        eyebrow="Solicitud de formación"
        title="Coordiná una capacitación con Biblioteca"
        description="Completá el formulario oficial para solicitar acompañamiento y conocer la disponibilidad."
        primary={{
          label: training.actionLabel,
          href: training.actionUrl,
          external: training.actionExternal
        }}
        secondary={{ label: "Volver a servicios", href: "/servicios" }}
      />
    </PageShell>
  );
}
