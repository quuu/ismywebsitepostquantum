import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import HomePage from "@/app/page";
import { Scanner } from "@/components/scanner";

function text(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

describe("homepage server render", () => {
  const html = renderToString(<HomePage />);

  it("ships the scoring explainer, footer links, and JSON-LD in raw HTML", () => {
    expect(html).toContain("<h1");
    expect(html).toContain("How the check works");
    expect(html).toContain('href="/about"');
    expect(html).toContain('href="/privacy"');
    expect(html).toContain('type="application/ld+json"');
    expect(text(html).length).toBeGreaterThan(1000);
  });

  it("renders idle content only where it is passed in", () => {
    expect(renderToString(<Scanner>{<p>idle-marker</p>}</Scanner>)).toContain("idle-marker");
    expect(renderToString(<Scanner initialDomain="vercel.com" />)).not.toContain(
      "How the check works"
    );
  });
});
