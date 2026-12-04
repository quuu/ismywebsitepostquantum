// HTTP content negotiation between HTML and Markdown (RFC 9110 §12.5.1),
// following https://acceptmarkdown.com/recipes/nextjs.

export const PRODUCES = ["text/html", "text/markdown"] as const;
export type ProducedType = (typeof PRODUCES)[number];

export const MARKDOWN_CONTENT_TYPE = "text/markdown; charset=utf-8";

interface AcceptEntry {
  type: string;
  q: number;
  specificity: number;
}

function parseAccept(header: string): AcceptEntry[] {
  return header
    .split(",")
    .map((raw) => raw.trim())
    .filter(Boolean)
    .map((raw) => {
      const parts = raw.split(";").map((s) => s.trim());
      const type = parts[0].toLowerCase();
      let q = 1;
      for (const param of parts.slice(1)) {
        const [name, value] = param.split("=").map((s) => s.trim());
        if (name?.toLowerCase() === "q") {
          const parsed = Number(value);
          if (!Number.isNaN(parsed)) q = Math.max(0, Math.min(1, parsed));
        }
      }
      const specificity = type === "*/*" ? 0 : type.endsWith("/*") ? 1 : 2;
      return { type, q, specificity };
    });
}

function matches(entry: AcceptEntry, candidate: string): boolean {
  if (entry.type === "*/*") return true;
  if (entry.type.endsWith("/*")) return candidate.startsWith(entry.type.slice(0, -1));
  return entry.type === candidate;
}

/**
 * Picks the representation to serve for an Accept header.
 * Returns null only when every type we produce is unmatched or explicitly rejected (q=0),
 * which callers should answer with 406. A missing or empty header means HTML.
 */
export function preferredType(header: string | null | undefined): ProducedType | null {
  if (!header || !header.trim()) return PRODUCES[0];
  const entries = parseAccept(header);
  if (entries.length === 0) return PRODUCES[0];

  let bestType: ProducedType | null = null;
  let bestQ = -1;
  let bestSpecificity = -1;
  let bestPosition = Infinity;

  for (const candidate of PRODUCES) {
    // The most specific matching range decides this candidate's q, regardless of order.
    let matched: AcceptEntry | null = null;
    let matchedPosition = Infinity;
    entries.forEach((entry, idx) => {
      if (!matches(entry, candidate)) return;
      if (
        matched === null ||
        entry.specificity > matched.specificity ||
        (entry.specificity === matched.specificity && idx < matchedPosition)
      ) {
        matched = entry;
        matchedPosition = idx;
      }
    });
    if (matched === null) continue;
    const { q, specificity } = matched as AcceptEntry;
    if (q <= 0) continue;

    // Highest q wins; then a named type beats a wildcard match; then client order.
    if (
      q > bestQ ||
      (q === bestQ && specificity > bestSpecificity) ||
      (q === bestQ && specificity === bestSpecificity && matchedPosition < bestPosition)
    ) {
      bestQ = q;
      bestSpecificity = specificity;
      bestPosition = matchedPosition;
      bestType = candidate;
    }
  }

  return bestType;
}

export function appendVaryAccept(headers: Headers): void {
  const existing = headers.get("Vary");
  if (!existing) {
    headers.set("Vary", "Accept");
    return;
  }
  const tokens = existing.split(",").map((s) => s.trim().toLowerCase());
  if (!tokens.includes("accept") && !tokens.includes("*")) {
    headers.set("Vary", `${existing}, Accept`);
  }
}

export const NOT_ACCEPTABLE_BODY =
  "Not Acceptable\n\nThis resource is available in:\n- text/html\n- text/markdown\n";
