import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function apiBaseUrl(): string {
  return (
    process.env.API_INTERNAL_URL ??
    process.env.API_PUBLIC_URL ??
    "http://localhost:4000/api/v1"
  ).replace(/\/+$/, "");
}

export async function GET() {
  if (process.env.ASSISTANT_ENABLED !== "true") {
    return NextResponse.json(
      { code: "ASSISTANT_DISABLED", message: "Asistente deshabilitado." },
      { status: 404, headers: { "Cache-Control": "private, no-store, max-age=0" } }
    );
  }
  try {
    const response = await fetch(`${apiBaseUrl()}/assistant/status`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4_000)
    });
    if (!response.ok) {
      return NextResponse.json(
        { available: false, configured: false },
        { status: 503, headers: { "Cache-Control": "private, no-store, max-age=0" } }
      );
    }
    const body = (await response.json()) as {
      data?: {
        configured?: boolean;
        liveStatus?: {
          isOpen: boolean;
          headline: string;
          detail: string;
          currentTimeManagua: string;
          schedule: string[];
        };
      };
    };
    return NextResponse.json(
      {
        available: true,
        configured: Boolean(body.data?.configured),
        liveStatus: body.data?.liveStatus ?? null
      },
      { status: 200, headers: { "Cache-Control": "private, no-store, max-age=0" } }
    );
  } catch {
    return NextResponse.json(
      { available: false, configured: false, liveStatus: null },
      { status: 503, headers: { "Cache-Control": "private, no-store, max-age=0" } }
    );
  }
}
