import {
  collectionQuerySchema,
  inventoryQuerySchema,
  materialTypeSchema,
  type CollectionQuery,
  type InventoryQuery
} from "@biblioteca-uam/contracts";

export type RouteSearch = Record<string, string | string[] | undefined>;

export function collectionFilters(input: RouteSearch, pageSize: number): CollectionQuery {
  const q = typeof input.q === "string" ? input.q.trim().slice(0, 120) : "";
  const faculty = typeof input.faculty === "string" ? input.faculty.trim().slice(0, 160) : "";
  const type = materialTypeSchema.safeParse(input.type);
  const year = collectionQuerySchema.shape.year.safeParse(input.year);
  const page = collectionQuerySchema.shape.page.safeParse(input.page);
  return {
    q: q || undefined,
    faculty: faculty || undefined,
    type: type.success ? type.data : undefined,
    year: year.success ? year.data : undefined,
    page: page.success ? page.data : 1,
    pageSize
  };
}

export function collectionSearch(
  { q, type, faculty, year, page, pageSize }: CollectionQuery,
  includeSize = false
) {
  const search = new URLSearchParams();
  if (q) search.set("q", q);
  if (type) search.set("type", type);
  if (faculty) search.set("faculty", faculty);
  if (year) search.set("year", String(year));
  if (page > 1) search.set("page", String(page));
  if (includeSize) search.set("pageSize", String(pageSize));
  return search.size ? `?${search}` : "";
}

export function inventoryFilters(input: RouteSearch, pageSize: number): InventoryQuery {
  const faculty = inventoryQuerySchema.shape.faculty.safeParse(input.faculty);
  const document = inventoryQuerySchema.shape.document.safeParse(input.document);
  const metadata = inventoryQuerySchema.shape.metadata.safeParse(input.metadata);
  return {
    ...collectionFilters(input, pageSize),
    faculty: faculty.success ? faculty.data : undefined,
    document: document.success ? document.data : undefined,
    metadata: metadata.success ? metadata.data : undefined
  };
}

export function inventorySearch(query: InventoryQuery, includeSize = false) {
  const search = new URLSearchParams(collectionSearch(query, includeSize));
  if (query.document) search.set("document", query.document);
  if (query.metadata) search.set("metadata", query.metadata);
  return search.size ? `?${search}` : "";
}
