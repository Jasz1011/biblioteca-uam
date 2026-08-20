import type { Metadata } from "next";
import { Alert, ErrorState } from "@biblioteca-uam/ui";
import { PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import type { PageContent } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Privacidad",
  description: "Principios provisionales de privacidad de la plataforma Biblioteca UAM.",
  alternates: { canonical: "/privacidad" }
};
export default async function PrivacyPage() {
  try {
    const page = await apiData<PageContent>("/content/pages/privacidad");
    return (
      <PageShell eyebrow="Privacidad desde el diseño" title={page.title} description={page.summary}>
        <article className="prose">
          <Alert title="Documento provisional" tone="warning">
            La política legal final requiere aprobación institucional antes de producción.
          </Alert>
          <p className="prose-lead">{page.body}</p>
          <h2>Principios aplicados</h2>
          <ul>
            <li>Minimización y propósito explícito.</li>
            <li>No almacenar contraseñas institucionales.</li>
            <li>No utilizar CIF como clave primaria universal.</li>
            <li>No conservar imágenes de carnet por defecto.</li>
            <li>Redactar información sensible de logs y trazas.</li>
          </ul>
        </article>
      </PageShell>
    );
  } catch {
    return (
      <PageShell title="Privacidad" description="Tratamiento responsable">
        <ErrorState>No fue posible cargar la información de privacidad.</ErrorState>
      </PageShell>
    );
  }
}
