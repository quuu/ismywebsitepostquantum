import type { SiteScoreReport } from "@/lib/scoring";
import {
  CONTENT_PAGES,
  HOME_SECTIONS,
  PRODUCT_KEYWORDS,
  REPO_URL,
  SCORING_URL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  type ContentPage,
  type ContentSection,
} from "@/lib/site-content";

function absolutize(text: string): string {
  return text.replace(/\]\(\//g, `](${SITE_URL}/`);
}

function renderSections(sections: ContentSection[], level = 2): string {
  const hashes = "#".repeat(level);
  return sections
    .map((section) => {
      const blocks = section.blocks.map((block) =>
        typeof block === "string" ? block : block.items.map((item) => `- ${item}`).join("\n")
      );
      return [`${hashes} ${section.heading}`, ...blocks].join("\n\n");
    })
    .join("\n\n");
}

const SITE_LINKS = [
  `- [About](${SITE_URL}/about): what the tool measures and who builds it`,
  `- [Contact](${SITE_URL}/contact): report a bug, dispute a score, or contribute`,
  `- [Privacy](${SITE_URL}/privacy): what data the scanner handles`,
  `- [llms.txt](${SITE_URL}/llms.txt): full scoring summary for agents`,
  `- [Sitemap](${SITE_URL}/sitemap.xml)`,
  `- [Source code](${REPO_URL}) (MIT)`,
].join("\n");

export function renderHomeMarkdown(): string {
  return `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

Topics: ${PRODUCT_KEYWORDS.join(", ")}.

${renderSections(HOME_SECTIONS)}

## Check a domain

- Open \`${SITE_URL}/<domain>\` (for example [${SITE_URL}/vercel.com](${SITE_URL}/vercel.com)) in a browser to run a live check.
- Recently checked domains can be read as JSON at \`GET ${SITE_URL}/api/check?domain=<domain>\` for five minutes after a scan.
- Fresh scans (\`POST /api/check\`) are protected by Vercel BotID and must be started from a browser.
- The complete rubric is in the [scoring table](${SCORING_URL}).

## More

${SITE_LINKS}
`;
}

export function renderContentPageMarkdown(page: ContentPage): string {
  return `# ${page.title}

> ${page.description}

${absolutize(renderSections(page.sections))}

---

Last updated ${page.lastModified}. Part of [${SITE_NAME}](${SITE_URL}/).
`;
}

function escapeCell(value: string): string {
  return value.replace(/\|/g, "\\|").replace(/\n/g, " ");
}

export function renderDomainMarkdown(domain: string, report: SiteScoreReport | null): string {
  const pageUrl = `${SITE_URL}/${encodeURIComponent(domain)}`;
  const jsonUrl = `${SITE_URL}/api/check?domain=${encodeURIComponent(domain)}`;

  if (!report) {
    return `# ${domain}

No recent post-quantum readiness result is cached for ${domain}.

- Open [${pageUrl}](${pageUrl}) in a browser to run a live TLS 1.3 handshake check. Fresh scans are protected by Vercel BotID and must be started from a browser.
- After a scan, the result is available for five minutes as Markdown at this URL and as JSON at [${jsonUrl}](${jsonUrl}).

See the [scoring table](${SCORING_URL}) for how scores are calculated, or go back to [${SITE_NAME}](${SITE_URL}/).
`;
  }

  const pillar = (title: string, p: SiteScoreReport["traffic"]) =>
    [
      `## ${title}: ${p.score}/${p.maxScore}`,
      `**${p.label}.** ${p.summary}`,
      p.checks.map((c) => `- ${c.label}: ${c.mono ? `\`${c.value}\`` : c.value}`).join("\n"),
    ].join("\n\n");

  const chain =
    report.chain.length > 0
      ? [
          "## Certificate chain",
          "| Role | Subject | Public key | Signature | Lifetime |\n| --- | --- | --- | --- | ---: |\n" +
            report.chain
              .map(
                (cert) =>
                  `| ${escapeCell(cert.role)} | ${escapeCell(cert.subject)} | ${escapeCell(cert.crypto.publicKeyLabel)} | ${escapeCell(cert.crypto.signatureAlgorithm)} | ${cert.lifetimeDays}d |`
              )
              .join("\n"),
        ].join("\n\n")
      : "";

  const recs =
    report.recommendations.length > 0
      ? [
          `## ${report.noActionNeeded ? "Status" : "Recommended next steps"}`,
          report.recommendations.map((r) => `- **${r.title}.** ${r.detail}`).join("\n"),
        ].join("\n\n")
      : "";

  return [
    `# ${report.domain}: ${report.overallScore}/100 (${report.grade})`,
    `> ${report.verdict}`,
    report.summary,
    `Scanned ${report.scannedAt} · ${report.resolvedIp}${report.provider ? ` · ${report.provider.name}` : ""}`,
    pillar("Traffic encryption", report.traffic),
    pillar("Certificates", report.certificates),
    chain,
    recs,
    `---\n\nJSON: [${jsonUrl}](${jsonUrl}) · Scoring: [scoring table](${SCORING_URL}) · [${SITE_NAME}](${SITE_URL}/)`,
  ]
    .filter(Boolean)
    .join("\n\n")
    .concat("\n");
}

export function renderNotFoundMarkdown(path: string): string {
  return `# Not found

There is no page at \`${path}\` on this site. To check a website, use \`${SITE_URL}/<domain>\` (for example [${SITE_URL}/vercel.com](${SITE_URL}/vercel.com)).

${SITE_LINKS}
- [Home](${SITE_URL}/)
`;
}

export const MARKDOWN_PAGE_PATHS = ["/", ...CONTENT_PAGES.map((p) => p.path)];
