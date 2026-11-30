import { NextResponse } from "next/server";
import { verifiedSession } from "@/lib/verified-session";

export const dynamic = "force-dynamic";

export async function GET() {
  const result = await verifiedSession();
  const session = result.status === "authenticated" ? result.session : null;

  return NextResponse.json(
    session
      ? { authenticated: true, user: { name: session.name } }
      : { authenticated: false, user: null },
    {
      status: result.status === "unavailable" ? 503 : 200,
      headers: {
        "Cache-Control": "private, no-store, max-age=0"
      }
    }
  );
}
