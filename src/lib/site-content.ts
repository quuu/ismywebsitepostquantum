// Single source of truth for the site's static prose. Rendered as HTML by
// src/components/rich-text.tsx and as Markdown by src/lib/markdown.ts.
// Inline syntax is a Markdown subset: [text](url) links and `code` spans.

export const SITE_URL = "https://ismywebsitepostquantum.vercel.app";
export const SITE_NAME = "Is my website post-quantum?";
export const SITE_DESCRIPTION =
  "Test any website for hybrid post-quantum TLS key exchange (ML-KEM) and inspect its certificate chain.";
export const REPO_URL = "https://github.com/rauchg/ismywebsitepostquantum";
export const SCORING_URL = `${REPO_URL}#scoring-algorithm-100-points`;
export const AUTHOR_X_URL = "https://x.com/rauchg";

/** Product terms that also appear in the homepage copy (used for meta keywords and JSON-LD). */
export const PRODUCT_KEYWORDS = [
  "post-quantum TLS checker",
  "post-quantum readiness",
  "ML-KEM",
  "X25519MLKEM768",
  "TLS 1.3",
  "certificate chain",
];

export type ContentBlock = string | { items: string[] };

export interface ContentSection {
  heading: string;
  blocks: ContentBlock[];
}

export interface ContentPage {
  path: "/" | "/about" | "/contact" | "/privacy";
  title: string;
  description: string;
  lastModified: string;
  sections: ContentSection[];
}

export const HOME_SECTIONS: ContentSection[] = [
  {
    heading: "How the check works",
    blocks: [
      "Enter a domain and this post-quantum TLS checker opens a live TLS 1.3 handshake on port 443 that offers a real `X25519MLKEM768` key share, then reads the server's reply and full X.509 certificate chain straight from the wire.",
    ],
  },
  {
    heading: "Traffic encryption (60 pts)",
    blocks: [
      "45 points for negotiating a standardized ML-KEM hybrid such as `X25519MLKEM768`, plus 15 for TLS 1.3 with TLS 1.0 and 1.1 disabled. Classical X25519 or P-256 key exchange earns no key exchange points, since recorded traffic could be decrypted by a future quantum computer.",
    ],
  },
  {
    heading: "Certificates (40 pts)",
    blocks: [
      "28 points for the weakest non-root certificate's algorithm, from ML-DSA down to P-256, plus 12 for short lifetimes that signal automated rotation. A is the best grade reachable on the public web today.",
    ],
  },
];

export const ABOUT_PAGE: ContentPage = {
  path: "/about",
  title: "About",
  description:
    "What Is my website post-quantum? measures, why post-quantum TLS matters, and who builds it.",
  lastModified: "2026-12-03",
  sections: [
    {
      heading: "What it is",
      blocks: [
        "Is my website post-quantum? is a free, open-source tool that scores any public website on post-quantum readiness from 0 to 100. It looks only at what a server reveals on the wire during a live TLS handshake: the key exchange group it negotiates, the TLS versions it accepts, and the certificate chain it presents. It does not crawl pages, sign in, or need any access to your infrastructure.",
      ],
    },
    {
      heading: "Why it matters",
      blocks: [
        "A large enough quantum computer would break the elliptic-curve and RSA cryptography that protects most HTTPS traffic today. Traffic recorded now could be decrypted later, which is why browsers and CDNs have started shipping hybrid ML-KEM key exchange (NIST FIPS 203, [RFC 10024](https://www.rfc-editor.org/info/rfc10024/)).",
        "Certificates are the other half of the problem. Post-quantum certificates are not yet available on the public WebPKI, so the score rewards the strongest interim algorithms and short, automated certificate lifetimes until they are.",
      ],
    },
    {
      heading: "How the score is calculated",
      blocks: [
        "Traffic encryption is worth 60 points and certificates are worth 40. The full rubric, with every point value and the reasoning behind it, is in the [scoring table](" +
          SCORING_URL +
          "). The implementation lives in [`src/lib/scoring.ts`](" +
          REPO_URL +
          "/blob/main/src/lib/scoring.ts).",
      ],
    },
    {
      heading: "Who builds it",
      blocks: [
        "The project was created by [@rauchg](" +
          AUTHOR_X_URL +
          ") and is MIT licensed. Source code, issues, and pull requests live on [GitHub](" +
          REPO_URL +
          "). Contributions are welcome, especially new post-quantum named groups and certificate OIDs, CDN detection fixes, and rubric updates as NIST, IETF, and CA/Browser Forum guidance evolves.",
      ],
    },
    {
      heading: "Limitations",
      blocks: [
        "Each result reflects one set of handshakes from Vercel's network at one moment. Servers that vary by region, client, or SNI can behave differently elsewhere. A score is a readiness signal, not a security audit.",
      ],
    },
  ],
};

export const CONTACT_PAGE: ContentPage = {
  path: "/contact",
  title: "Contact",
  description: "How to report a problem, dispute a score, or contribute to Is my website post-quantum?",
  lastModified: "2026-12-03",
  sections: [
    {
      heading: "Report a bug or suggest a change",
      blocks: [
        "The best way to reach the project is a [GitHub issue](" +
          REPO_URL +
          "/issues). Include the domain you checked, the score you saw, and what you expected. The result JSON from `/api/check?domain=example.com` is the most useful thing to attach.",
      ],
    },
    {
      heading: "Questions about a score",
      blocks: [
        "Scores come only from what your server returns during the handshake. If you changed your TLS configuration recently, wait for the five-minute result cache to expire and check again. If you think the rubric itself is wrong, open an issue with references to the guidance you are relying on.",
      ],
    },
    {
      heading: "Contribute",
      blocks: [
        "Pull requests are welcome at [github.com/rauchg/ismywebsitepostquantum](" +
          REPO_URL +
          "). To run the site locally, clone the repository, then run `pnpm install` and `pnpm dev`.",
      ],
    },
    {
      heading: "Reach the author",
      blocks: [
        "For anything that does not belong in a public issue, message [@rauchg](" + AUTHOR_X_URL + ") on X.",
      ],
    },
  ],
};

export const PRIVACY_PAGE: ContentPage = {
  path: "/privacy",
  title: "Privacy",
  description: "What data Is my website post-quantum? handles when you check a domain.",
  lastModified: "2026-12-03",
  sections: [
    {
      heading: "Summary",
      blocks: [
        "This site has no accounts, no advertising, and no analytics scripts. It only needs the domain you want to check, and the results it produces describe that domain's public TLS configuration, not you.",
      ],
    },
    {
      heading: "What happens when you check a domain",
      blocks: [
        "The domain you enter is sent to `/api/check`. The server resolves it, connects to it on port 443 from Vercel's network, and scores the handshake and certificate chain.",
        {
          items: [
            "Complete results are stored in Vercel Runtime Cache for five minutes, keyed only by domain, so repeat checks do not hit the target server again.",
            "During that window anyone can read the cached result at `/api/check?domain=example.com`. Results are not linked to the person who requested them.",
            "Result pages such as `/example.com` and their preview images are public URLs that you can share.",
          ],
        },
      ],
    },
    {
      heading: "Bot protection",
      blocks: [
        "To prevent automated abuse of the scanner, fresh checks are protected by [Vercel BotID](https://vercel.com/docs/botid), which runs a check in your browser and verifies it when you submit a domain.",
      ],
    },
    {
      heading: "Hosting",
      blocks: [
        "The site runs on Vercel. Like any web host, Vercel processes request data such as IP address, user agent, and requested URL to serve and secure the site. See [Vercel's privacy policy](https://vercel.com/legal/privacy-policy) for details.",
      ],
    },
    {
      heading: "Questions",
      blocks: [
        "The full source code is on [GitHub](" +
          REPO_URL +
          ") if you want to verify any of this. For questions, see the [contact page](/contact).",
      ],
    },
  ],
};

export const CONTENT_PAGES = [ABOUT_PAGE, CONTACT_PAGE, PRIVACY_PAGE] as const;

export const HOME_LAST_MODIFIED = "2026-12-03";

export function contentPageForPath(path: string): ContentPage | undefined {
  return CONTENT_PAGES.find((page) => page.path === path);
}

/** Plain-text length of a page's prose, excluding link URLs and code markers. */
export function plainTextLength(sections: ContentSection[]): number {
  const text = sections
    .flatMap((section) => [
      section.heading,
      ...section.blocks.flatMap((block) => (typeof block === "string" ? [block] : block.items)),
    ])
    .join(" ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`/g, "");
  return text.length;
}
