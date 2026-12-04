import { REPO_URL, SCORING_URL, AUTHOR_X_URL } from "@/lib/site-content";

const FOOTER_LINK =
  "text-[#333333] underline underline-offset-2 transition hover:text-[#171717]";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-[#eaeaea] pt-8 text-center">
      <p className="mx-auto max-w-xl text-[13px] leading-[1.6] text-[#666666]">
        Scores combine traffic encryption (60 pts) and X.509 certificate chain readiness (40 pts)
        based on observable network checks (
        <a href={SCORING_URL} target="_blank" rel="noreferrer" className={FOOTER_LINK}>
          scoring table
        </a>
        ). This check is open source and derived from the best available information. MIT
        licensed and contributions welcome on{" "}
        <a href={REPO_URL} target="_blank" rel="noreferrer" className={FOOTER_LINK}>
          GitHub
        </a>
        {" - made by "}
        <a href={AUTHOR_X_URL} target="_blank" rel="noreferrer" className={FOOTER_LINK}>
          @rauchg
        </a>
        .
      </p>
      <nav
        aria-label="Site"
        className="mt-3 flex items-center justify-center gap-4 text-[12px] text-[#8f8f8f]"
      >
        <a href="/about" className="transition hover:text-[#171717]">
          About
        </a>
        <a href="/contact" className="transition hover:text-[#171717]">
          Contact
        </a>
        <a href="/privacy" className="transition hover:text-[#171717]">
          Privacy
        </a>
      </nav>
    </footer>
  );
}
