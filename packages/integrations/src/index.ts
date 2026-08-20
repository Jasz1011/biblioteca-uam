export type ProviderResult<T> =
  | { ok: true; data: T; source: string; durationMs: number }
  | { ok: false; error: ProviderError; durationMs: number };

export interface ProviderError {
  code: "timeout" | "unavailable" | "invalid-response" | "not-configured";
  message: string;
  retryable: boolean;
}

export interface CatalogRecord {
  externalId: string;
  title: string;
  authors: string[];
  publicationYear?: number;
  availability?: string;
  sourceUrl?: string;
}

export interface ThesisRecord {
  externalId: string;
  title: string;
  authors: string[];
  abstract: string;
  year: number;
  sourceUrl: string;
}

export interface JournalRecord {
  externalId: string;
  title: string;
  description: string;
  sourceUrl: string;
}

export interface IdentityProvider {
  validateAccessToken(token: string): Promise<{ subject: string; roles: string[] }>;
}
export interface StudentDirectoryProvider {
  findByInstitutionalId(id: string): Promise<ProviderResult<{ referenceId: string }>>;
}
export interface CatalogProvider {
  search(query: string): Promise<ProviderResult<CatalogRecord[]>>;
}
export interface ThesisRepositoryProvider {
  search(query: string): Promise<ProviderResult<ThesisRecord[]>>;
}
export interface JournalProvider {
  list(): Promise<ProviderResult<JournalRecord[]>>;
}
export interface LoanAnalyticsProvider {
  readAggregates(range: { from: Date; to: Date }): Promise<ProviderResult<unknown>>;
}
export interface NotificationProvider {
  send(message: {
    recipientRef: string;
    template: string;
    variables: Record<string, string>;
  }): Promise<ProviderResult<{ deliveryId: string }>>;
}
export interface ObjectStorageProvider {
  put(
    key: string,
    content: Uint8Array,
    contentType: string
  ): Promise<ProviderResult<{ key: string }>>;
}
export interface SearchEmbeddingProvider {
  embed(text: string): Promise<ProviderResult<number[]>>;
}

export async function withTimeout<T>(operation: Promise<T>, timeoutMs = 4_000): Promise<T> {
  return Promise.race([
    operation,
    new Promise<never>((_, reject) => {
      const timer = setTimeout(() => reject(new Error("provider_timeout")), timeoutMs);
      timer.unref?.();
    })
  ]);
}

export class DevelopmentCatalogProvider implements CatalogProvider {
  async search(query: string): Promise<ProviderResult<CatalogRecord[]>> {
    void query;
    return {
      ok: false,
      error: {
        code: "not-configured",
        message: "Catálogo institucional pendiente; no se simulan existencias",
        retryable: false
      },
      durationMs: 0
    };
  }
}

export function assertProviderSafety(appEnvironment: string, providers: readonly string[]): void {
  if (appEnvironment === "production" && providers.includes("development")) {
    throw new Error("Los adaptadores de desarrollo no pueden activarse en producción");
  }
}
