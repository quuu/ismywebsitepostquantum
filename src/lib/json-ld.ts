import {
  AUTHOR_X_URL,
  PRODUCT_KEYWORDS,
  REPO_URL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site-content";

/** schema.org description of the homepage: a free web application with a known author. */
export function homeJsonLd() {
  const author = {
    "@type": "Person",
    "@id": `${SITE_URL}/#author`,
    name: "Guillermo Rauch",
    alternateName: "rauchg",
    url: AUTHOR_X_URL,
    sameAs: [AUTHOR_X_URL, "https://github.com/rauchg"],
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        description: SITE_DESCRIPTION,
        inLanguage: "en",
        publisher: { "@id": `${SITE_URL}/#author` },
      },
      {
        "@type": "WebApplication",
        "@id": `${SITE_URL}/#app`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        description:
          "Live TLS 1.3 handshake probe and X.509 certificate chain inspector that scores any public website on post-quantum readiness (ML-KEM key exchange and certificate strength).",
        applicationCategory: "SecurityApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript to run a check.",
        isAccessibleForFree: true,
        keywords: PRODUCT_KEYWORDS.join(", "),
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        license: `${REPO_URL}/blob/main/LICENSE`,
        sameAs: [REPO_URL],
        author: { "@id": `${SITE_URL}/#author` },
        isPartOf: { "@id": `${SITE_URL}/#website` },
      },
      author,
    ],
  };
}
