import { z } from "zod";

export const publicationStatusSchema = z.enum(["DRAFT", "PUBLISHED"]);

export const materialTypeSchema = z.enum(["THESIS", "BOOK", "JOURNAL"]);
export type MaterialType = z.infer<typeof materialTypeSchema>;
export const materialLabels = {
  THESIS: "Tesis",
  BOOK: "Libro",
  JOURNAL: "Revista"
} satisfies Record<MaterialType, string>;

export const listMetaSchema = z.object({
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive()
});

export const contentPageSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  slug: z.string(),
  summary: z.string(),
  body: z.string(),
  status: publicationStatusSchema,
  version: z.number().int(),
  publishedAt: z.string().datetime().nullable().or(z.date().nullable()).optional()
});

export const serviceSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  slug: z.string(),
  summary: z.string(),
  body: z.string(),
  audience: z.string(),
  actionLabel: z.string().nullable().optional(),
  actionUrl: z.string().nullable().optional()
});

export const thesisSchema = z.object({
  id: z.string().uuid(),
  externalId: z.string(),
  slug: z.string(),
  title: z.string(),
  abstract: z.string(),
  materialType: materialTypeSchema.optional(),
  authors: z.array(z.string()),
  faculty: z.string(),
  career: z.string().optional(),
  year: z.number().int(),
  keywords: z.array(z.string()),
  sourceUrl: z.union([z.string().url(), z.literal("")]),
  hasStoredDocument: z.boolean().optional(),
  documentStorage: z.enum(["R2", "PRIVATE"]).optional()
});

export type ContentPageContract = z.infer<typeof contentPageSchema>;
export type ServiceContract = z.infer<typeof serviceSchema>;
export type ThesisContract = z.infer<typeof thesisSchema>;
export type CollectionRecord = ThesisContract & { materialType: MaterialType };

const queryInteger = (max: number) =>
  z.preprocess(
    (value) => (typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value),
    z.number().int().min(1).max(max)
  );

export const collectionQuerySchema = z
  .object({
    q: z.string().trim().min(1).max(120).optional(),
    type: materialTypeSchema.optional(),
    faculty: z.string().trim().min(1).max(160).optional(),
    year: queryInteger(9999).optional(),
    page: queryInteger(100_000).default(1),
    pageSize: queryInteger(50).default(8)
  })
  .strict();
export type CollectionQuery = z.infer<typeof collectionQuerySchema>;
export const inventoryQuerySchema = collectionQuerySchema.extend({
  faculty: z.string().min(1).max(160).optional(),
  document: z.enum(["linked", "missing"]).optional(),
  metadata: z.enum(["complete", "incomplete"]).optional()
});
export type InventoryQuery = z.infer<typeof inventoryQuerySchema>;
export type MetadataIssue = "title" | "abstract" | "authors" | "faculty" | "year" | "keywords";

const editorialText = (max: number) => z.string().trim().max(max).default("");
export const editorialMetadataSchema = z.strictObject({
  materialType: materialTypeSchema,
  title: z.string().trim().min(3).max(200),
  abstract: editorialText(4000),
  authors: z.array(z.string().trim().min(1).max(160)).max(20).default([]),
  faculty: editorialText(160),
  year: z.number().int().min(1000).max(9999).nullable().default(null),
  keywords: z.array(z.string().trim().min(1).max(100)).max(20).default([]),
  program: editorialText(160),
  publisher: editorialText(160),
  edition: editorialText(120),
  isbn: editorialText(24),
  issn: editorialText(16),
  medium: editorialText(120),
  sourceUrl: z
    .string()
    .trim()
    .max(300)
    .refine(
      (value) =>
        !value || /^https:\/\/acervo\.uam\.edu\.ni\/(?:id\/eprint\/)?[1-9]\d*\/?$/.test(value),
      "Usá el enlace HTTPS de la ficha en Acervo UAM"
    )
    .default(""),
  source: editorialText(300),
  rightsNote: editorialText(500)
});
export type EditorialMetadata = z.infer<typeof editorialMetadataSchema>;
export const editorialStateSchema = z.enum([
  "DRAFT",
  "IN_REVIEW",
  "APPROVED",
  "PUBLISHED",
  "WITHDRAWN"
]);
export type EditorialState = z.infer<typeof editorialStateSchema>;
export const editorialTransitionSchema = z.enum([
  "submit",
  "return",
  "approve",
  "publish",
  "withdraw",
  "revise"
]);
export type EditorialTransition = z.infer<typeof editorialTransitionSchema>;
export const editorialVersionSchema = queryInteger(2_000_000_000);
export const editorialListQuerySchema = z.strictObject({
  page: queryInteger(100_000).default(1),
  q: z.string().trim().max(120).optional(),
  state: editorialStateSchema.optional()
});
export const editorialEditSchema = z.strictObject({
  version: editorialVersionSchema,
  metadata: editorialMetadataSchema
});
export const editorialActionSchema = z.strictObject({
  version: editorialVersionSchema,
  action: editorialTransitionSchema,
  note: editorialText(240)
});
export const editorialPdfMaxBytes = 10 * 1024 * 1024;
export const editorialStateLabels: Record<EditorialState, string> = {
  DRAFT: "Borrador",
  IN_REVIEW: "En revisión",
  APPROVED: "Aprobada",
  PUBLISHED: "Publicada",
  WITHDRAWN: "Retirada"
};
export type EditorialListItem = {
  id: string;
  title: string;
  materialType: MaterialType;
  state: EditorialState;
  revision: number;
  publishedRevision: number | null;
  updatedAt: string;
};
export type EditorialDetail = EditorialListItem & {
  metadata: EditorialMetadata;
  version: number;
  slug: string;
  document: { filename: string; size: number } | null;
  history: {
    id: string;
    action: string;
    subject: string;
    note: string;
    revision: number;
    createdAt: string;
  }[];
};
export type EditorialList = {
  subject: string;
  capabilities: { edit: boolean; review: boolean; publish: boolean };
  records: EditorialListItem[];
  total: number;
  page: number;
  pages: number;
};

export interface CollectionPage {
  records: CollectionRecord[];
  total: number;
  page: number;
  pageSize: number;
  faculties: string[];
  years: number[];
}

export interface InventoryPage extends Omit<CollectionPage, "records"> {
  subject: string;
  records: (Pick<
    CollectionRecord,
    "id" | "slug" | "externalId" | "title" | "authors" | "faculty" | "year" | "materialType"
  > & { hasStoredDocument: boolean; metadataIssues: MetadataIssue[] })[];
  metrics: {
    published: number;
    drafts: number;
    withStoredDocument: number;
    withIncompleteMetadata: number;
    byType: { type: MaterialType; published: number; drafts: number }[];
    byFaculty: { name: string; count: number }[];
    byYear: { year: number; count: number }[];
  };
}

export interface ApiList<T> {
  data: T[];
  meta: z.infer<typeof listMetaSchema>;
}

export class BibliotecaApiClient {
  constructor(
    private readonly baseUrl: string,
    private readonly fetcher: typeof fetch = fetch
  ) {}

  async get<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await this.fetcher(`${this.baseUrl}${path}`, {
      ...init,
      headers: { Accept: "application/json", ...init?.headers },
      signal: init?.signal ?? AbortSignal.timeout(5_000)
    });
    if (!response.ok) {
      throw new ApiClientError(response.status, `La API respondió ${response.status}`);
    }
    return (await response.json()) as T;
  }
}

export class ApiClientError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}
