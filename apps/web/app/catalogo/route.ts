import { catalogUrl } from "@/lib/official-content";

export function GET() {
  return Response.redirect(catalogUrl, 307);
}
