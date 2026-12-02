import { readFile } from "node:fs/promises";
import { join } from "node:path";

// PDF.js uses this JavaScript decoder for the CCITT scans in the official Modelo.
// No WebAssembly policy exemption or external script host is needed.
export async function GET(_request: Request, { params }: { params: Promise<{ asset: string }> }) {
  const { asset } = await params;
  if (asset !== "jbig2_nowasm_fallback.js" && asset !== "openjpeg_nowasm_fallback.js") {
    return new Response(null, { status: 404 });
  }

  const data = await readFile(join(process.cwd(), "node_modules", "pdfjs-dist", "wasm", asset));
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "public, max-age=900",
      "X-Content-Type-Options": "nosniff"
    }
  });
}
