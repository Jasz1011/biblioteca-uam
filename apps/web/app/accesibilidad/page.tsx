import type { Metadata } from "next";
import { Article, Gateway, PageNote, PageSection, PageShell } from "@/components/page-shell";
import { librarySectionLinks } from "@/lib/official-content";

export const metadata: Metadata = {
  title: "Accesibilidad",
  description: "Características de acceso del portal y canal para reportar barreras.",
  alternates: { canonical: "/accesibilidad" }
};

export default function AccessibilityPage() {
  return (
    <PageShell
      eyebrow="Acceso al portal"
      title="Accesibilidad"
      description="Estas son las características concretas incorporadas al portal y la información útil para reportar una barrera de acceso."
      sectionLinks={librarySectionLinks}
      variant="policy"
    >
      <PageSection
        eyebrow="Características actuales"
        title="Una navegación más clara"
        description="Las páginas renovadas priorizan estructura, teclado, lectura y adaptación."
      >
        <Article>
          <h2>Navegación y estructura</h2>
          <ul>
            <li>Enlace para saltar directamente al contenido principal.</li>
            <li>Regiones, encabezados y enlaces con nombres que describen su función.</li>
            <li>Navegación por teclado y foco visible en los controles interactivos.</li>
          </ul>

          <h2>Lectura y movimiento</h2>
          <ul>
            <li>Diseño adaptable para distintos tamaños de pantalla y niveles de ampliación.</li>
            <li>Texto alternativo en las imágenes informativas de las páginas renovadas.</li>
            <li>Reducción de transiciones cuando el sistema solicita menos movimiento.</li>
          </ul>
        </Article>
      </PageSection>

      <Gateway
        eyebrow="Ayudanos a identificarla"
        title="Reportá una barrera"
        description="Al comunicarte, indicá la dirección de la página, qué intentabas hacer, qué ocurrió y el navegador o tecnología de asistencia que utilizabas, cuando corresponda."
        primary={{ label: "Ir a contacto", href: "/contacto" }}
      />

      <PageNote title="Alcance de esta información">
        <p>
          Esta página describe funciones presentes en el portal. No representa una certificación
          externa ni declara conformidad total con un estándar de accesibilidad.
        </p>
      </PageNote>
    </PageShell>
  );
}
