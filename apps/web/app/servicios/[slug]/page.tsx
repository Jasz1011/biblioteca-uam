import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@biblioteca-uam/ui";
import { PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import type { Service } from "@/lib/types";

export const dynamic = "force-dynamic";
export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const item = await apiData<Service>(`/services/${encodeURIComponent(slug)}`);
    return {
      title: item.name,
      description: item.summary,
      alternates: { canonical: `/servicios/${slug}` }
    };
  } catch {
    return { title: "Servicio" };
  }
}
export default async function ServiceDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let item: Service;
  try {
    item = await apiData<Service>(`/services/${encodeURIComponent(slug)}`);
  } catch {
    notFound();
  }
  const visual =
    slug === "reserva-de-espacios"
      ? {
          src: "/images/uam-library/reserva-sala-ruben-dario.jpg",
          alt: "Pieza informativa oficial para reservar la sala Rubén Darío"
        }
      : slug === "asesoria-bibliografica"
        ? {
            src: "/images/uam-library/asesoria-bibliografica.jpg",
            alt: "Pieza informativa oficial del servicio de asesoría bibliográfica"
          }
        : null;
  const publicBody = item.body.replace(
    " Las condiciones y disponibilidad mostradas son contenido de desarrollo pendiente de aprobación institucional.",
    ""
  );
  return (
    <PageShell eyebrow="Servicio" title={item.name} description={item.summary}>
      {visual ? (
        <figure className="service-poster">
          <Image src={visual.src} alt={visual.alt} width={772} height={642} />
        </figure>
      ) : null}
      <div className="article-layout">
        <article className="prose">
          <Badge>{item.audience}</Badge>
          <p className="prose-lead">{publicBody}</p>
          <h2>¿Cómo solicitarlo?</h2>
          <p>
            Usá el enlace disponible o comunicate con la Biblioteca. El equipo te indicará los
            requisitos, horarios y próximos pasos.
          </p>
          <div className="action-row">
            <Link className="ui-link ui-link--button" href={item.actionUrl ?? "/contacto"}>
              {item.actionLabel ?? "Contactar a la biblioteca"}
            </Link>
            <Link className="ui-link" href="/servicios">
              Volver a servicios
            </Link>
          </div>
        </article>
        <aside className="article-aside">
          <strong>Acceso institucional</strong>
          <p>
            Algunos servicios son exclusivos para la comunidad UAM y pueden requerir que iniciés
            sesión con tu identidad institucional.
          </p>
        </aside>
      </div>
    </PageShell>
  );
}
