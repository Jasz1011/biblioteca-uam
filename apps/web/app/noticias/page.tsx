import type { Metadata } from "next";
import { apiData } from "@/lib/api";
import type { NewsArticle } from "@/lib/types";
import { NewsExperience } from "./news-experience";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Noticias",
  description: "Noticias y archivo de la Biblioteca Pablo Antonio Cuadra.",
  alternates: { canonical: "/noticias" }
};

export default async function NewsPage() {
  const publishedNews = await apiData<NewsArticle[]>("/news?pageSize=50").catch(() => null);
  const portalArticles = publishedNews
    ? publishedNews.filter((item) => !item.isDevelopmentSeed)
    : [];

  return (
    <NewsExperience portalArticles={portalArticles} apiUnavailable={publishedNews === null} />
  );
}
