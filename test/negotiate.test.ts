import { describe, expect, it } from "vitest";
import { appendVaryAccept, preferredType } from "@/lib/negotiate";

describe("preferredType", () => {
  it.each([
    [null, "text/html"],
    ["", "text/html"],
    ["*/*", "text/html"],
    ["text/html", "text/html"],
    ["text/markdown", "text/markdown"],
    ["TEXT/MARKDOWN", "text/markdown"],
    // Claude Code / Copilot CLI style: tie at q=1 goes to client order
    ["text/markdown, text/html, */*", "text/markdown"],
    ["text/html, text/markdown", "text/html"],
    // q-values
    ["text/html;q=0.5, text/markdown", "text/markdown"],
    ["text/markdown;q=0.5, text/html", "text/html"],
    ["text/markdown;q=0.9, text/html;q=0.8", "text/markdown"],
    // a named type beats a wildcard at equal q
    ["*/*, text/markdown", "text/markdown"],
    ["text/*, text/markdown", "text/markdown"],
    // typical browser navigation
    [
      "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
      "text/html",
    ],
    // specific q=0 overrides a wildcard
    ["text/html;q=0, */*", "text/markdown"],
    ["text/markdown;q=0, */*", "text/html"],
  ])("Accept %j -> %s", (header, expected) => {
    expect(preferredType(header)).toBe(expected);
  });

  it.each([["application/pdf"], ["application/json"], ["text/markdown;q=0, text/html;q=0"]])(
    "returns null (406) when nothing we produce is acceptable: %s",
    (header) => {
      expect(preferredType(header)).toBeNull();
    }
  );
});

describe("appendVaryAccept", () => {
  it("sets Vary when missing", () => {
    const h = new Headers();
    appendVaryAccept(h);
    expect(h.get("Vary")).toBe("Accept");
  });
  it("appends to an existing Vary without duplicating", () => {
    const h = new Headers({ Vary: "rsc, next-router-state-tree" });
    appendVaryAccept(h);
    expect(h.get("Vary")).toBe("rsc, next-router-state-tree, Accept");
    appendVaryAccept(h);
    expect(h.get("Vary")).toBe("rsc, next-router-state-tree, Accept");
  });
});
