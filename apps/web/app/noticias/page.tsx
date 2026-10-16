import type { Metadata } from "next";
import { LinkLedger, PageSection, PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import { communitySectionLinks, verifiedNews } from "@/lib/official-content";
import type { NewsArticle } from "@/lib/types";

export const dynamic = "force-dynamic";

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

export default async function NewsPage() {
  const publishedNews = await apiData<NewsArticle[]>("/news?pageSize=50").catch(() => []);
  const items = [
    ...publishedNews
      .filter((item) => !item.isDevelopmentSeed)
      .map((item) => ({
        title: item.title,
        description: item.excerpt,
        meta: item.category?.name ?? "Biblioteca UAM",
        href: `/noticias/${item.slug}`,
        action: "Leer noticia"
      })),
    ...officialNewsItems
  ];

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
        <LinkLedger items={items} label="Historias oficiales de la Universidad Americana" />
      </PageSection>
    </PageShell>
  );
}
