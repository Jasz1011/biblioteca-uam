import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { publicSiteOrigin } from "@/lib/auth";
import { sameOriginMutation } from "@/lib/session-policy";

export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 28_672;

function apiBaseUrl(): string {
  return (
    process.env.API_INTERNAL_URL ??
    process.env.API_PUBLIC_URL ??
    "http://localhost:4000/api/v1"
  ).replace(/\/+$/, "");
}

export async function POST(request: Request) {
  if (process.env.ASSISTANT_ENABLED !== "true") {
    return NextResponse.json(
      { code: "ASSISTANT_DISABLED", message: "Asistente deshabilitado." },
      { status: 404, headers: { "Cache-Control": "private, no-store, max-age=0" } }
    );
  }

  if (!sameOriginMutation(request, publicSiteOrigin())) {
    return NextResponse.json(
      { code: "FORBIDDEN_ORIGIN", message: "Origen de solicitud no permitido." },
      { status: 403, headers: { "Cache-Control": "private, no-store, max-age=0" } }
    );
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json(
      { code: "INVALID_BODY", message: "No se pudo leer la solicitud." },
      { status: 400, headers: { "Cache-Control": "private, no-store, max-age=0" } }
    );
  }

  if (!rawBody || Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
    return NextResponse.json(
      { code: "PAYLOAD_TOO_LARGE", message: "La consulta excede el tamaño permitido." },
      { status: 400, headers: { "Cache-Control": "private, no-store, max-age=0" } }
    );
  }

  const correlationId = request.headers.get("x-correlation-id")?.trim() || randomUUID();

  try {
    const upstream = await fetch(`${apiBaseUrl()}/assistant/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Correlation-Id": correlationId
      },
      body: rawBody,
      cache: "no-store",
      signal: AbortSignal.timeout(60_000)
    });

    const contentType = upstream.headers.get("content-type") ?? "";
    const parsed = contentType.includes("application/json")
      ? ((await upstream.json()) as Record<string, unknown>)
      : null;

    if (!upstream.ok) {
      const isRouteMissing = upstream.status === 404;
      const safeStatus =
        upstream.status === 400 || upstream.status === 429 || upstream.status === 503
          ? upstream.status
          : 503;
      const code = isRouteMissing
        ? "ASSISTANT_ROUTE_NOT_LOADED"
        : typeof parsed?.code === "string"
          ? parsed.code
          : safeStatus === 429
            ? "ASSISTANT_RATE_LIMITED"
            : safeStatus === 400
              ? "INVALID_REQUEST"
              : "ASSISTANT_UNAVAILABLE";
      const message = isRouteMissing
        ? "La API en ejecución no tiene cargado BiblioGuía todavía. Reinicia el servidor (`corepack pnpm dev`) para activar el asistente."
        : typeof parsed?.message === "string"
          ? parsed.message
          : Array.isArray(parsed?.message)
            ? "Revisa tu consulta e inténtalo de nuevo."
            : "BiblioGuía UAM no está disponible en este momento.";

      return NextResponse.json(
        { code, message },
        {
          status: safeStatus,
          headers: {
            "Cache-Control": "private, no-store, max-age=0",
            "X-Correlation-Id": correlationId
          }
        }
      );
    }

    return NextResponse.json(parsed ?? {}, {
      status: 200,
      headers: {
        "Cache-Control": "private, no-store, max-age=0",
        "X-Correlation-Id": correlationId
      }
    });
  } catch {
    return NextResponse.json(
      {
        code: "API_UNAVAILABLE",
        message:
          "No se pudo conectar con la API del portal para responder esta consulta. Verifica que los servicios estén activos o usa el buscador del portal."
      },
      {
        status: 503,
        headers: {
          "Cache-Control": "private, no-store, max-age=0",
          "X-Correlation-Id": correlationId
        }
      }
    );
  }
}
