import { z } from "zod";

export const publicationStatusSchema = z.enum(["DRAFT", "PUBLISHED"]);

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
  authors: z.array(z.string()),
  faculty: z.string(),
  year: z.number().int(),
  keywords: z.array(z.string()),
  sourceUrl: z.union([z.string().url(), z.literal("")]),
  hasStoredDocument: z.boolean().optional()
});

export type ContentPageContract = z.infer<typeof contentPageSchema>;
export type ServiceContract = z.infer<typeof serviceSchema>;
export type ThesisContract = z.infer<typeof thesisSchema>;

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
