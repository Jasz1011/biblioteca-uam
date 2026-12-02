import { libraryModelPdfUrl, libraryRulesUrl } from "@/lib/official-content";

export const libraryDocuments = [
  {
    id: "modelo",
    title: "Modelo de Biblioteca",
    edition: "Biblioteca UAM",
    filename: "Modelo-de-Biblioteca-01.pdf",
    source: libraryModelPdfUrl
  },
  {
    id: "reglamento",
    title: "Reglamento de Biblioteca",
    edition: "Octubre de 2026 · versión 02",
    filename: "Reglamento-version-bolsillo.pdf",
    source: libraryRulesUrl
  }
] as const;

export type LibraryDocument = (typeof libraryDocuments)[number];

export function documentUrl(id: LibraryDocument["id"]) {
  return `/modelo-y-reglamento/pdf/${id}`;
}
