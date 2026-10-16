export interface PageContent {
  isDevelopmentSeed?: boolean;
  id: string;
  title: string;
  slug: string;
  summary: string;
  body: string;
}

export interface Service {
  isDevelopmentSeed?: boolean;
  id: string;
  name: string;
  slug: string;
  summary: string;
  body: string;
  audience: string;
  actionLabel?: string | null;
  actionUrl?: string | null;
}

export interface Resource {
  isDevelopmentSeed?: boolean;
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  accessUrl?: string | null;
  accessNote?: string | null;
}

export interface NewsArticle {
  isDevelopmentSeed?: boolean;
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  publishedAt?: string | null;
  category?: { name: string } | null;
}

export interface LibraryEvent {
  isDevelopmentSeed?: boolean;
  id: string;
  title: string;
  slug: string;
  summary: string;
  body: string;
  location: string;
  startsAt: string;
  endsAt?: string | null;
}

export interface Thesis {
  isDevelopmentSeed?: boolean;
  id: string;
  externalId: string;
  slug: string;
  title: string;
  abstract: string;
  authors: string[];
  faculty: string;
  year: number;
  keywords: string[];
  sourceUrl: string;
}

export interface Faq {
  isDevelopmentSeed?: boolean;
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface SearchResult {
  id: string;
  type: string;
  title: string;
  description: string;
  href: string;
}

export interface AdminItem {
  id: string;
  title: string;
  slug?: string | null;
  summary: string;
  body: string;
  status: "DRAFT" | "PUBLISHED";
  version: number;
  category?: string | null;
  audience?: string | null;
  location?: string | null;
  startsAt?: string | null;
  accessUrl?: string | null;
  updatedAt: string;
}
