import { NextResponse, type NextRequest } from "next/server";
import { NOT_ACCEPTABLE_BODY, appendVaryAccept, preferredType } from "@/lib/negotiate";
import { STATIC_ASSET_EXT_RE } from "@/lib/static-asset";

// Markdown content negotiation (https://acceptmarkdown.com): every page URL serves HTML or
// Markdown depending on the Accept header, with Vary: Accept on both.

// Explicit Markdown siblings for the fixed content pages. Domain pages have no .md sibling
// because .md is also a real TLD (e.g. /999.md must stay a domain page).
const EXPLICIT_MARKDOWN: Record<string, string> = {
  "/index.md": "/api/markdown",
  "/about.md": "/api/markdown/about",
  "/contact.md": "/api/markdown/contact",
  "/privacy.md": "/api/markdown/privacy",
};

function rewriteTo(request: NextRequest, pathname: string): NextResponse {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  const res = NextResponse.rewrite(url);
  appendVaryAccept(res.headers);
  return res;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const explicit = EXPLICIT_MARKDOWN[pathname];
  if (explicit) return rewriteTo(request, explicit);

  // Static files and Next.js client navigations (RSC payloads, prefetches) are not negotiated.
  if (
    STATIC_ASSET_EXT_RE.test(pathname) ||
    request.headers.has("rsc") ||
    request.headers.has("next-router-prefetch") ||
    request.headers.has("next-action")
  ) {
    return NextResponse.next();
  }

  const accept = request.headers.get("accept");
  const chosen = preferredType(accept);

  if (chosen === "text/markdown") {
    return rewriteTo(request, `/api/markdown${pathname === "/" ? "" : pathname}`);
  }

  if (chosen === null) {
    return new NextResponse(NOT_ACCEPTABLE_BODY, {
      status: 406,
      headers: { "Content-Type": "text/plain; charset=utf-8", Vary: "Accept" },
    });
  }

  const res = NextResponse.next();
  appendVaryAccept(res.headers);
  return res;
}

export const config = {
  // Excludes API routes, Next.js internals, OG images, .well-known, and Vercel BotID's
  // challenge endpoints (src/instrumentation-client.ts), which must never be negotiated.
  matcher: [
    "/((?!api/|_next/|_vercel/|og/|\\.well-known/|149e9513-01fa-4fb0-aad4-566afd725d1b/).*)",
  ],
};
