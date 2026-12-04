import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { parseCleanDomain } from "@/lib/domain-path";
import { homeJsonLd } from "@/lib/json-ld";
import {
  CONTENT_PAGES,
  HOME_SECTIONS,
  PRODUCT_KEYWORDS,
  SITE_URL,
  plainTextLength,
} from "@/lib/site-content";

describe("trust pages", () => {
  it.each(CONTENT_PAGES.map((p) => [p.path, p] as const))(
    "%s has at least 500 characters of prose",
    (_path, page) => {
      expect(plainTextLength(page.sections)).toBeGreaterThanOrEqual(500);
    }
  );
});

describe("homepage copy", () => {
  it("has enough server-rendered prose on its own", () => {
    expect(plainTextLength(HOME_SECTIONS)).toBeGreaterThanOrEqual(500);
  });
  it("contains the first product keyword used for discoverability", () => {
    const text = JSON.stringify(HOME_SECTIONS);
    expect(text).toContain(PRODUCT_KEYWORDS[0]);
  });
});

describe("JSON-LD", () => {
  it("describes the site as a free WebApplication with an author", () => {
    const data = homeJsonLd();
    expect(data["@context"]).toBe("https://schema.org");
    const app = data["@graph"].find((n) => n["@type"] === "WebApplication") as Record<string, unknown>;
    expect(app).toMatchObject({
      name: "Is my website post-quantum?",
      url: `${SITE_URL}/`,
      offers: { "@type": "Offer", price: "0" },
    });
    expect(typeof app.description).toBe("string");
    const person = data["@graph"].find((n) => n["@type"] === "Person");
    expect(person).toMatchObject({ name: "Guillermo Rauch" });
  });
});

describe("sitemap", () => {
  it("lists the homepage and trust pages with lastmod", () => {
    const entries = sitemap();
    expect(entries.map((e) => e.url)).toEqual([
      `${SITE_URL}/`,
      `${SITE_URL}/about`,
      `${SITE_URL}/contact`,
      `${SITE_URL}/privacy`,
    ]);
    for (const e of entries) expect(e.lastModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("parseCleanDomain", () => {
  it.each([
    ["vercel.com", "vercel.com"],
    ["Vercel.COM", "vercel.com"],
    ["999.md", "999.md"],
    ["robots.txt", null],
    ["sitemap.xml", null],
    ["__ora-404-probe", null],
    ["%E0%A4%A", null],
  ])("%s -> %s", (input, expected) => {
    expect(parseCleanDomain(input)).toBe(expected);
  });
});
