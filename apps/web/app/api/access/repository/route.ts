import { NextResponse } from "next/server";
import { requirePortalAccess } from "@/lib/access-gateway";
import { repositoryUrl } from "@/lib/official-content";

export const dynamic = "force-dynamic";

export async function GET() {
  const returnTo = "/api/access/repository";
  const denied = await requirePortalAccess(returnTo);
  if (denied) return denied;

  return NextResponse.redirect(repositoryUrl);
}
