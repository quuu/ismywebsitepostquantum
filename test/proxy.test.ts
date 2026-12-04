import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "@/proxy";

const BASE = "https://ismywebsitepostquantum.vercel.app";

function run(path: string, headers: Record<string, string> = {}) {
  return proxy(new NextRequest(`${BASE}${path}`, { headers }));
}

function rewriteTarget(res: Response): string | null {
  const target = res.headers.get("x-middleware-rewrite");
  return target ? new URL(target).pathname : null;
}

describe("proxy content negotiation", () => {
  it("rewrites Markdown requests for the homepage", () => {
    const res = run("/", { accept: "text/markdown" });
    expect(rewriteTarget(res)).toBe("/api/markdown");
    expect(res.headers.get("vary")).toContain("Accept");
  });

  it("rewrites Markdown requests for content and domain pages and unknown paths", () => {
    expect(rewriteTarget(run("/about", { accept: "text/markdown" }))).toBe("/api/markdown/about");
    expect(rewriteTarget(run("/vercel.com", { accept: "text/markdown" }))).toBe(
      "/api/markdown/vercel.com"
    );
    expect(rewriteTarget(run("/__missing", { accept: "text/markdown" }))).toBe(
      "/api/markdown/__missing"
    );
  });

  it("passes HTML requests through with Vary: Accept", () => {
    const res = run("/", { accept: "text/html" });
    expect(rewriteTarget(res)).toBeNull();
    expect(res.headers.get("x-middleware-next")).toBe("1");
    expect(res.headers.get("vary")).toBe("Accept");
  });

  it("serves explicit .md siblings regardless of Accept", () => {
    expect(rewriteTarget(run("/index.md"))).toBe("/api/markdown");
    expect(rewriteTarget(run("/privacy.md", { accept: "text/html" }))).toBe(
      "/api/markdown/privacy"
    );
  });

  it("keeps .md domains (Moldova TLD) as domain pages", () => {
    const res = run("/999.md", { accept: "text/html" });
    expect(rewriteTarget(res)).toBeNull();
  });

  it("returns 406 when neither HTML nor Markdown is acceptable", async () => {
    const res = run("/", { accept: "application/pdf" });
    expect(res.status).toBe(406);
    expect(res.headers.get("vary")).toBe("Accept");
    expect(await res.text()).toContain("text/markdown");
  });

  it("does not negotiate static files or Next.js client navigations", () => {
    expect(run("/llms.txt", { accept: "application/pdf" }).status).toBe(200);
    expect(rewriteTarget(run("/sitemap.xml", { accept: "text/markdown" }))).toBeNull();
    expect(rewriteTarget(run("/", { accept: "text/markdown", rsc: "1" }))).toBeNull();
    expect(run("/", { accept: "text/x-component", rsc: "1" }).status).toBe(200);
  });
});

describe("proxy matcher", () => {
  it("excludes API, internals, and BotID challenge paths", async () => {
    const { config } = await import("@/proxy");
    const re = new RegExp(`^${config.matcher[0]}$`);
    for (const path of ["/", "/about", "/vercel.com", "/__missing"]) expect(re.test(path)).toBe(true);
    for (const path of [
      "/api/check",
      "/_next/static/x.js",
      "/og/vercel.com",
      "/.well-known/security.txt",
      "/149e9513-01fa-4fb0-aad4-566afd725d1b/2d206a39-8ed7-437e-a3be-862e0f06eea3/a-4-a/x",
    ])
      expect(re.test(path)).toBe(false);
  });
});
