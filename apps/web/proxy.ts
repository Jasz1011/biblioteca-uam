import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/admin")) {
    const home = new URL("/", request.url);
    home.searchParams.set("scopeNotice", "administration_out_of_scope");
    return NextResponse.redirect(home);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
