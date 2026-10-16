import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Article, Gateway, PageNote, PageShell } from "@/components/page-shell";
import { serviceDetails, serviceSectionLinks } from "@/lib/official-content";

type ServiceSlug = keyof typeof serviceDetails;

export const dynamicParams = false;

function findService(slug: string) {
  if (!Object.prototype.hasOwnProperty.call(serviceDetails, slug)) return null;
  return serviceDetails[slug as ServiceSlug];
}

export function generateStaticParams() {
  return Object.keys(serviceDetails).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = findService(slug);

  if (!service) notFound();

  return {
    title: service.name,
    description: service.summary,
    alternates: { canonical: `/servicios/${slug}` }
  };
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = findService(slug);

  if (!service) notFound();

  return (
    <PageShell
      eyebrow={service.eyebrow}
      title={service.name}
      description={service.summary}
      image={service.image}
      sectionLinks={serviceSectionLinks}
      variant="article"
    >
      <Article>
        <h2>Cómo te acompaña la Biblioteca</h2>
        <p>{service.body}</p>
        {"highlights" in service ? (
          <>
            <h2>Qué podés trabajar</h2>
            <ul>
              {service.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
          </>
        ) : null}
        {"steps" in service ? (
          <>
            <h2>Pasos publicados para la reserva</h2>
            <ol>
              {service.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </>
        ) : null}
      </Article>

      <Gateway
        eyebrow="Siguiente paso"
        title={service.actionLabel}
        description="Usá el canal oficial indicado y el equipo de Biblioteca te orientará sobre los próximos pasos."
        primary={{
          label: service.actionLabel,
          href: service.actionUrl,
          ...(service.actionExternal ? { external: true } : {})
        }}
        secondary={{ label: "Volver a servicios", href: "/servicios" }}
      />

      <PageNote title="Atención de Biblioteca">
        <p>
          Los requisitos, horarios y disponibilidad se confirman por el canal oficial de cada
          servicio.
        </p>
      </PageNote>
    </PageShell>
  );
}
