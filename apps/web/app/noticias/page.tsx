import type { Metadata } from "next";
import { LinkLedger, PageSection, PageShell } from "@/components/page-shell";
import { communitySectionLinks, verifiedNews } from "@/lib/official-content";

export const metadata: Metadata = {
  title: "Historias de Biblioteca",
  description: "Lectura, formación y novedades publicadas en canales oficiales de UAM.",
  alternates: { canonical: "/noticias" }
};

const officialNewsItems = verifiedNews.map((item) => ({
  ...item,
  action: "Leer en UAM",
  external: true
}));

export default function NewsPage() {
  return (
    <PageShell
      eyebrow="Comunidad y formación"
      title="Historias de Biblioteca"
      description="Lectura, creación y recursos académicos contados desde publicaciones oficiales de la Universidad Americana."
      image={{
        src: "/images/uam-library/club-de-lectura.jpg",
        alt: "Integrantes del Club de Lectura UAM reunidos en la Biblioteca",
        width: 2048,
        height: 1365,
        caption: "Club de Lectura, Escritura y Poesía UAM"
      }}
      sectionLinks={communitySectionLinks}
      variant="directory"
    >
      <PageSection
        eyebrow="Fuente UAM"
        title="Publicaciones verificadas"
        description="Cada historia abre su publicación original con fecha y contexto institucional."
      >
        <LinkLedger
          items={officialNewsItems}
          label="Historias oficiales de la Universidad Americana"
        />
      </PageSection>
    </PageShell>
  );
}
