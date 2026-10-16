import { NextResponse, type NextRequest } from "next/server";
import { getSession, publicSiteOrigin } from "@/lib/auth";

async function forward(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ message: "Sesión requerida" }, { status: 401 });

  if (!["GET", "HEAD"].includes(request.method)) {
    const origin = request.headers.get("origin");
    if (origin && origin !== publicSiteOrigin()) {
      return NextResponse.json({ message: "Origen no permitido" }, { status: 403 });
    }
  }

  const { path } = await context.params;
  const base =
    process.env.API_INTERNAL_URL ?? process.env.API_PUBLIC_URL ?? "http://localhost:4000/api/v1";
  const target = new URL(`${base}/admin/${path.map(encodeURIComponent).join("/")}`);
  target.search = request.nextUrl.search;
  const body = ["GET", "HEAD"].includes(request.method) ? undefined : await request.text();
  const requestedCorrelation = request.headers.get("x-correlation-id");
  const correlationId =
    requestedCorrelation && /^[a-zA-Z0-9._-]{8,80}$/.test(requestedCorrelation)
      ? requestedCorrelation
      : crypto.randomUUID();
  const init: RequestInit = {
    method: request.method,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${session.accessToken}`,
      "Content-Type": request.headers.get("content-type") ?? "application/json",
      "X-Correlation-Id": correlationId
    },
    cache: "no-store",
    signal: AbortSignal.timeout(8_000)
  };
  if (body !== undefined) init.body = body;
  try {
    const response = await fetch(target, init);
    return new NextResponse(await response.text(), {
      status: response.status,
      headers: {
        "Content-Type": response.headers.get("content-type") ?? "application/json",
        "X-Correlation-Id": response.headers.get("x-correlation-id") ?? correlationId
      }
    });
  } catch (error: unknown) {
    const isTimeout =
      error instanceof DOMException && ["AbortError", "TimeoutError"].includes(error.name);
    return NextResponse.json(
      {
        message: isTimeout
          ? "La API administrativa excedió el tiempo de espera"
          : "La API administrativa no está disponible",
        correlationId
      },
      {
        status: isTimeout ? 504 : 502,
        headers: { "X-Correlation-Id": correlationId }
      }
    );
  }
}

export const GET = forward;
export const POST = forward;
export const PATCH = forward;
export const DELETE = forward;
