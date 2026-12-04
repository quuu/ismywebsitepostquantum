import { parseCleanDomain } from "@/lib/domain-path";
import {
  renderContentPageMarkdown,
  renderDomainMarkdown,
  renderHomeMarkdown,
  renderNotFoundMarkdown,
} from "@/lib/markdown";
import { MARKDOWN_CONTENT_TYPE } from "@/lib/negotiate";
import { getCachedReport } from "@/lib/scan-cache";
import { contentPageForPath } from "@/lib/site-content";

// Markdown representation of every HTML page. src/proxy.ts rewrites requests here when the
// client's Accept header prefers text/markdown (or for explicit .md URLs).
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function markdown(body: string, status: number, cacheControl: string): Response {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": MARKDOWN_CONTENT_TYPE,
      Vary: "Accept",
      "Cache-Control": cacheControl,
    },
  });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug?: string[] }> }
): Promise<Response> {
  const { slug = [] } = await params;
  const path = `/${slug.join("/")}`;

  if (slug.length === 0) {
    return markdown(renderHomeMarkdown(), 200, "public, s-maxage=3600, stale-while-revalidate=86400");
  }

  const page = contentPageForPath(path);
  if (page) {
    return markdown(
      renderContentPageMarkdown(page),
      200,
      "public, s-maxage=3600, stale-while-revalidate=86400"
    );
  }

  if (slug.length === 1) {
    const domain = parseCleanDomain(slug[0]);
    if (domain) {
      const report = await getCachedReport(domain);
      return markdown(
        renderDomainMarkdown(domain, report),
        200,
        "public, s-maxage=60, stale-while-revalidate=300"
      );
    }
  }

  return markdown(renderNotFoundMarkdown(path), 404, "public, s-maxage=60");
}
