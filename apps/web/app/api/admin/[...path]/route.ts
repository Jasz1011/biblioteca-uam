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
  const init: RequestInit = {
    method: request.method,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${session.accessToken}`,
      "Content-Type": request.headers.get("content-type") ?? "application/json",
      "X-Correlation-Id": request.headers.get("x-correlation-id") ?? crypto.randomUUID()
    },
    cache: "no-store",
    signal: AbortSignal.timeout(8_000)
  };
  if (body !== undefined) init.body = body;
  const response = await fetch(target, init);
  return new NextResponse(await response.text(), {
    status: response.status,
    headers: { "Content-Type": response.headers.get("content-type") ?? "application/json" }
  });
}

export const GET = forward;
export const POST = forward;
export const PATCH = forward;
export const DELETE = forward;
