import { libraryDocuments } from "../../documents";

const maxBytes = 4 * 1024 * 1024;
const pdfMagic = [37, 80, 68, 70, 45]; // %PDF-

export async function GET(request: Request, context: { params: Promise<{ document: string }> }) {
  const { document: id } = await context.params;
  const document = libraryDocuments.find((item) => item.id === id);
  if (!document) {
    return new Response("Documento no encontrado.", { status: 404 });
  }

  const failure = () =>
    new Response("El documento oficial no está disponible en este momento.", {
      status: 503,
      headers: { "Cache-Control": "no-store" }
    });

  try {
    const response = await fetch(document.source, {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(9000)
    });
    const contentType = response.headers.get("content-type")?.split(";")[0]?.trim();
    if (
      !response.ok ||
      contentType !== "application/pdf" ||
      Number(response.headers.get("content-length")) > maxBytes ||
      !response.body
    ) {
      await response.body?.cancel();
      return failure();
    }

    const reader = response.body.getReader();
    const parts: Uint8Array[] = [];
    let total = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > maxBytes) {
          await reader.cancel();
          return failure();
        }
        parts.push(value);
      }
    } finally {
      reader.releaseLock();
    }

    const pdf = new Uint8Array(total);
    let offset = 0;
    for (const part of parts) {
      pdf.set(part, offset);
      offset += part.byteLength;
    }
    if (!pdfMagic.every((byte, index) => pdf[index] === byte)) return failure();

    const disposition =
      new URL(request.url).searchParams.get("download") === "1" ? "attachment" : "inline";
    return new Response(pdf, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Length": String(total),
        "Content-Disposition": `${disposition}; filename="${document.filename}"`,
        "Cache-Control": "public, max-age=900",
        "X-Content-Type-Options": "nosniff"
      }
    });
  } catch {
    return failure();
  }
}
