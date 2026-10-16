import type { Metadata } from "next";
import { Article, Gateway, PageNote, PageSection, PageShell } from "@/components/page-shell";
import { librarySectionLinks } from "@/lib/official-content";

export const metadata: Metadata = {
  title: "Privacidad",
  description: "Información provisional sobre privacidad en el portal de la Biblioteca UAM.",
  alternates: { canonical: "/privacidad" },
  robots: { index: false, follow: true }
};

export default function PrivacyPage() {
  return (
    <PageShell
      eyebrow="Información provisional"
      title="Privacidad"
      description="Una explicación inicial sobre la navegación pública, los sitios externos y el cuidado de la información al utilizar este portal."
      sectionLinks={librarySectionLinks}
      variant="policy"
    >
      <PageNote title="Pendiente de aprobación institucional">
        <p>
          Este texto es provisional y no sustituye una política de privacidad aprobada por la
          Universidad Americana. Mientras esté pendiente de revisión, se solicita a los buscadores
          que no indexen esta página.
        </p>
      </PageNote>

      <PageSection
        eyebrow="Alcance"
        title="Navegación y servicios enlazados"
        description="Los servicios enlazados se consultan en sitios distintos y pueden publicar condiciones propias."
      >
        <Article>
          <h2>Navegación pública</h2>
          <p>
            Podés consultar las páginas públicas de la Biblioteca sin iniciar sesión. Si una función
            llegara a pedir información personal, deberá explicar para qué se solicita y cómo se
            utilizará antes de que decidás continuar.
          </p>

          <h2>Enlaces a otros sitios</h2>
          <p>
            El catálogo, el Portal de Revistas y algunos formularios se abren en sitios distintos a
            este portal. Antes de enviar información, revisá el aviso de privacidad y las
            condiciones publicadas por el sitio de destino.
          </p>

          <h2>Información que conviene proteger</h2>
          <p>
            No compartás contraseñas, documentos de identidad ni información sensible a través de
            consultas generales. Utilizá únicamente los campos y canales que la Universidad
            identifique para el trámite que necesitás realizar.
          </p>

          <h2>Consultas sobre privacidad</h2>
          <p>
            Si necesitás aclarar qué información solicita un servicio antes de utilizarlo,
            comunicate por los datos públicos de contacto de la Biblioteca.
          </p>
        </Article>
      </PageSection>

      <Gateway
        eyebrow="Antes de enviar información"
        title="Consultá a la Biblioteca"
        description="Usá el canal institucional para confirmar qué datos requiere un servicio o para comunicar una inquietud relacionada con esta página provisional."
        primary={{ label: "Ver datos de contacto", href: "/contacto" }}
      />
    </PageShell>
  );
}
