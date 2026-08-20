import type { Metadata } from "next";
import { ErrorState } from "@biblioteca-uam/ui";
import { PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import type { PageContent } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Accesibilidad",
  description: "Compromiso y características de accesibilidad del portal Biblioteca UAM.",
  alternates: { canonical: "/accesibilidad" }
};
export default async function AccessibilityPage() {
  try {
    const page = await apiData<PageContent>("/content/pages/accesibilidad");
    return (
      <PageShell eyebrow="WCAG 2.2 AA" title={page.title} description={page.summary}>
        <article className="prose">
          <p className="prose-lead">{page.body}</p>
          <h2>Características incluidas</h2>
          <ul>
            <li>Saltar al contenido y navegación completa por teclado.</li>
            <li>Foco visible, regiones semánticas y nombres accesibles.</li>
            <li>Contraste de texto y controles revisado para AA.</li>
            <li>Diseño adaptable y áreas táctiles amplias.</li>
            <li>Animación reducida cuando el sistema lo solicita.</li>
          </ul>
          <h2>Reportar una barrera</h2>
          <p>
            Utilizá los canales de contacto e indicá la página, el navegador y la tecnología de
            asistencia cuando sea posible.
          </p>
        </article>
      </PageShell>
    );
  } catch {
    return (
      <PageShell title="Accesibilidad" description="Compromiso de acceso">
        <ErrorState>No fue posible cargar la declaración de accesibilidad.</ErrorState>
      </PageShell>
    );
  }
}
