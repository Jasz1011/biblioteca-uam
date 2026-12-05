import { type NextRequest, NextResponse } from "next/server";
import { editorialPdfMaxBytes } from "@biblioteca-uam/contracts";
import { internalApiUrl } from "@/lib/access-gateway";
import { editorialEnabled } from "@/lib/editorial-access";
import { getSession, publicSiteOrigin } from "@/lib/auth";
import { sameOriginMutation } from "@/lib/session-policy";

export const dynamic = "force-dynamic";
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const message = (text: string, status: number) =>
  NextResponse.json(
    { message: text },
    { status, headers: { "Cache-Control": "private, no-store" } }
  );
const jsonLimit = 32 * 1024;
const multipartLimit = editorialPdfMaxBytes + 16 * 1024;

async function boundedBody(
  request: NextRequest,
  limit: number
): Promise<Uint8Array<ArrayBuffer> | null> {
  if (Number(request.headers.get("content-length")) > limit || !request.body) return null;
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > limit) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const output = new Uint8Array(total);
  let position = 0;
  for (const chunk of chunks) {
    output.set(chunk, position);
    position += chunk.byteLength;
  }
  return output;
}

async function proxy(request: NextRequest, { params }: { params: Promise<{ path?: string[] }> }) {
  if (!editorialEnabled(request.headers.get("host") ?? "")) return message("No encontrado", 404);
  const { path = [] } = await params;
  const [id = "", action] = path;
  const method = request.method;
  const mutation = method !== "GET";
  const allowed =
    (method === "POST" && !path.length) ||
    (uuid.test(id) &&
      ((path.length === 1 && method === "PATCH") ||
        (path.length === 2 &&
          ((action === "document" && (method === "GET" || method === "POST")) ||
            (action === "transition" && method === "POST")))));
  if (!allowed) return message("Operación no disponible", 404);
  if (mutation && !sameOriginMutation(request, publicSiteOrigin()))
    return message("Origen no permitido", 403);
  try {
    const session = await getSession();
    if (!session) return message("La sesión expiró. Ingresá de nuevo.", 401);
    const contentType = request.headers.get("content-type") ?? "";
    const file = action === "document" && method === "POST";
    if (
      mutation &&
      (file
        ? !/^multipart\/form-data;\s*boundary=/i.test(contentType)
        : !/^application\/json(?:;|$)/i.test(contentType))
    )
      return message("Formato de solicitud no admitido", 415);
    const body = mutation ? await boundedBody(request, file ? multipartLimit : jsonLimit) : null;
    if (mutation && !body) return message("La solicitud supera el tamaño permitido", 413);
    const response = await fetch(
      internalApiUrl(`/editorial${path.length ? "/" + path.join("/") : ""}`),
      {
        method,
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(20_000),
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
          ...(mutation ? { "Content-Type": contentType } : {})
        },
        ...(body ? { body } : {})
      }
    );
    const type = response.headers.get("content-type")?.split(";")[0];
    if (response.ok && action === "document" && method === "GET" && type === "application/pdf")
      return new NextResponse(response.body, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="ficha-${id}.pdf"`,
          "Content-Security-Policy": "sandbox",
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "private, no-store"
        }
      });
    if (type !== "application/json" || response.status >= 500)
      return message(
        "No se pudo confirmar la operación. Actualizá el expediente antes de reintentar.",
        503
      );
    return new NextResponse(response.body, {
      status: response.status,
      headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" }
    });
  } catch {
    return message(
      "No se pudo confirmar la operación. Actualizá el expediente antes de reintentar.",
      503
    );
  }
}

export { proxy as GET, proxy as POST, proxy as PATCH };
