import { journalsUrl } from "@/lib/official-content";

export function GET() {
  return Response.redirect(journalsUrl, 307);
}
