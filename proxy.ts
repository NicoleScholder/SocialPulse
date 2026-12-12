import { NextResponse, type NextRequest } from "next/server";

// Schnelle Vorab-Prüfung: ohne Login-Cookie direkt zur Login-Seite.
// Die echte Prüfung passiert auf jeder Seite (requireUser).
export function proxy(request: NextRequest) {
  if (!request.cookies.has("sp_session")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!login|registrieren|api|_next|icon.svg|favicon.ico).*)"],
};
