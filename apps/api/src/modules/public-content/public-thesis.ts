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
    year: item.year,
    keywords: item.keywords,
    sourceUrl: item.documentKey ? "" : item.sourceUrl,
    hasStoredDocument: Boolean(item.documentKey)
  };
}
