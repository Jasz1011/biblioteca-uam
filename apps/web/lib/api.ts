import { BibliotecaApiClient } from "@biblioteca-uam/contracts";

function baseUrl(): string {
  return (
    process.env.API_INTERNAL_URL ?? process.env.API_PUBLIC_URL ?? "http://localhost:4000/api/v1"
  );
}

export async function apiData<T>(path: string, init?: RequestInit): Promise<T> {
  const client = new BibliotecaApiClient(baseUrl());
  const response = await client.get<{ data: T }>(path, { cache: "no-store", ...init });
  return response.data;
}

export async function apiList<T>(
  path: string
): Promise<{ data: T[]; meta?: { total: number; page: number; pageSize: number } }> {
  const client = new BibliotecaApiClient(baseUrl());
  return client.get(path, { cache: "no-store" });
}
