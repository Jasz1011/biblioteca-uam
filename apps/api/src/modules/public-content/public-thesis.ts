import type { ThesisReference } from "@biblioteca-uam/database";
import type { CollectionRecord } from "@biblioteca-uam/contracts";

/** An allowlist: private storage keys and future internal fields must not reach public JSON. */
export function publicThesis(item: ThesisReference): CollectionRecord {
  return {
    id: item.id,
    externalId: item.externalId,
    slug: item.slug,
    title: item.title,
    materialType: item.materialType,
    abstract: item.abstract,
    authors: item.authors,
    faculty: item.faculty,
    ...(item.career ? { career: item.career } : {}),
    year: item.year,
    keywords: item.keywords,
    sourceUrl: item.documentKey || item.editorialDocumentId ? "" : item.sourceUrl,
    hasStoredDocument: Boolean(item.documentKey || item.editorialDocumentId),
    ...(item.editorialDocumentId
      ? { documentStorage: "PRIVATE" as const }
      : item.documentKey
        ? { documentStorage: "R2" as const }
        : {})
  };
}
