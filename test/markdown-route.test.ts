import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SiteScoreReport } from "@/lib/scoring";

const getCachedReport = vi.fn<(domain: string) => Promise<SiteScoreReport | null>>();
vi.mock("@/lib/scan-cache", () => ({ getCachedReport: (d: string) => getCachedReport(d) }));

const { GET } = await import("@/app/api/markdown/[[...slug]]/route");

function call(slug?: string[]) {
  return GET(new Request("https://example.test/api/markdown"), {
    params: Promise.resolve(slug ? { slug } : {}),
  });
}

function expectMarkdownHeaders(res: Response) {
  expect(res.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
  expect(res.headers.get("vary")).toBe("Accept");
}

const REPORT = {
  domain: "example.com",
  resolvedIp: "93.184.216.34",
  scannedAt: "2026-12-03T00:00:00.000Z",
  durationMs: 420,
  provider: { id: "vercel", name: "Vercel" },
  noActionNeeded: false,
  overallScore: 90,
  grade: "A",
  verdict: "Post-quantum traffic encryption is active",
  summary: "Summary text.",
  traffic: {
    score: 60,
    maxScore: 60,
    status: "post-quantum",
    label: "ML-KEM hybrid",
    headline: "",
    summary: "Traffic summary.",
    checks: [{ label: "Key exchange", value: "X25519MLKEM768", mono: true, status: "pass" }],
  },
  certificates: {
    score: 30,
    maxScore: 40,
    status: "classical",
    label: "RSA-2048",
    headline: "",
    summary: "Cert summary.",
    checks: [{ label: "Leaf key", value: "RSA-2048", status: "info" }],
  },
  chain: [
    {
      role: "leaf",
      subject: "CN=example.com | test",
      issuer: "CN=CA",
      validFrom: "",
      validTo: "",
      lifetimeDays: 90,
      daysRemaining: 60,
      isExpired: false,
      fingerprint256: "ab",
      crypto: { publicKeyLabel: "RSA-2048", signatureAlgorithm: "sha256WithRSAEncryption" },
    },
  ],
  recommendations: [{ priority: "next", title: "Use a P-384 certificate", detail: "Details." }],
  raw: {},
} as unknown as SiteScoreReport;

describe("Markdown route", () => {
  beforeEach(() => getCachedReport.mockReset().mockResolvedValue(null));

  it("serves the homepage as Markdown", async () => {
    const res = await call();
    expect(res.status).toBe(200);
    expectMarkdownHeaders(res);
    const body = await res.text();
    expect(body.startsWith("# Is my website post-quantum?")).toBe(true);
    expect(body).toContain("post-quantum TLS checker");
    expect(body.length).toBeGreaterThan(500);
  });

  it.each(["about", "contact", "privacy"])("serves /%s as Markdown", async (slug) => {
    const res = await call([slug]);
    expect(res.status).toBe(200);
    expectMarkdownHeaders(res);
    const body = await res.text();
    expect(body).toMatch(/^# /);
    // relative links are made absolute for agents
    expect(body).not.toMatch(/\]\(\//);
  });

  it("returns a Markdown 404 with links for unknown paths", async () => {
    const res = await call(["__ora-404-probe"]);
    expect(res.status).toBe(404);
    expectMarkdownHeaders(res);
    const body = await res.text();
    expect(body).toContain("# Not found");
    expect(body).toContain("/llms.txt");
    expect(body).toContain("/sitemap.xml");
  });

  it("404s for static-looking and nested paths", async () => {
    expect((await call(["robots.txt"])).status).toBe(404);
    expect((await call(["vercel.com", "extra"])).status).toBe(404);
  });

  it("explains how to scan a domain with no cached result", async () => {
    const res = await call(["Vercel.com"]);
    expect(res.status).toBe(200);
    expect(getCachedReport).toHaveBeenCalledWith("vercel.com");
    expect(await res.text()).toContain("No recent post-quantum readiness result is cached for vercel.com");
  });

  it("renders a cached report", async () => {
    getCachedReport.mockResolvedValue(REPORT);
    const body = await (await call(["example.com"])).text();
    expect(body).toContain("# example.com: 90/100 (A)");
    expect(body).toContain("## Traffic encryption: 60/60");
    expect(body).toContain("- Key exchange: `X25519MLKEM768`");
    expect(body).toContain("| leaf | CN=example.com \\| test | RSA-2048 |");
    expect(body).toContain("## Recommended next steps");
  });
});
