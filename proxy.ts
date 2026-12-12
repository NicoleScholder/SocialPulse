import { NextResponse, type NextRequest } from "next/server";

// Wer noch keinen Namen gewählt hat, landet auf der Startseite „Wer bist du?“.
export function proxy(request: NextRequest) {
  if (!request.cookies.has("sp_profile")) {
    return NextResponse.redirect(new URL("/start", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!start|api|robots.txt|_next|icon.svg|favicon.ico).*)"],
};
