import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Article, Gateway, PageNote, PageShell, type PageImage } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import { serviceDetails, serviceSectionLinks } from "@/lib/official-content";
import type { Service } from "@/lib/types";

type ServiceSlug = keyof typeof serviceDetails;

export const dynamic = "force-dynamic";

type ServiceView = {
  name: string;
  summary: string;
  body: string;
  eyebrow: string;
  image?: PageImage;
  highlights?: readonly string[];
  steps?: readonly string[];
  actionLabel: string;
  actionUrl: string;
  actionExternal: boolean;
};

const fetchService = cache((slug: string) =>
  apiData<Service>(`/services/${encodeURIComponent(slug)}`)
);

function externalDestination(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

async function findService(slug: string): Promise<ServiceView | null> {
  if (Object.prototype.hasOwnProperty.call(serviceDetails, slug)) {
    const service = serviceDetails[slug as ServiceSlug];
    return {
      name: service.name,
      summary: service.summary,
      body: service.body,
      eyebrow: service.eyebrow,
      ...(service.image ? { image: service.image } : {}),
      ...("highlights" in service ? { highlights: service.highlights } : {}),
      ...("steps" in service ? { steps: service.steps } : {}),
      actionLabel: service.actionLabel,
      actionUrl: service.actionUrl,
      actionExternal: service.actionExternal
    };
  }

  const service = await fetchService(slug).catch(() => null);
  if (!service || service.isDevelopmentSeed) return null;
  const actionUrl = service.actionUrl ?? "/contacto";
  return {
    name: service.name,
    summary: service.summary,
    body: service.body,
    eyebrow: service.audience,
    actionLabel: service.actionLabel ?? "Contactá a la Biblioteca",
    actionUrl,
    actionExternal: externalDestination(actionUrl)
  };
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
  const service = await findService(slug);

  if (!service) notFound();

  return {
    title: service.name,
    description: service.summary,
    alternates: { canonical: `/servicios/${slug}` }
  };
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = await findService(slug);

  if (!service) notFound();

  return (
    <PageShell
      eyebrow={service.eyebrow}
      title={service.name}
      description={service.summary}
      {...(service.image ? { image: service.image } : {})}
      sectionLinks={serviceSectionLinks}
      variant="article"
    >
      <Article>
        <h2>Cómo te acompaña la Biblioteca</h2>
        <p>{service.body}</p>
        {service.highlights?.length ? (
          <>
            <h2>Qué podés trabajar</h2>
            <ul>
              {service.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
          </>
        ) : null}
        {service.steps?.length ? (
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
