import type { Metadata } from "next";
import { ContentSections } from "@/components/rich-text";
import { SiteFooter } from "@/components/site-footer";
import { SITE_NAME, type ContentPage } from "@/lib/site-content";

export function contentPageMetadata(page: ContentPage): Metadata {
  const title = `${page.title} - ${SITE_NAME}`;
  return {
    title,
    description: page.description,
    alternates: {
      canonical: page.path,
      types: { "text/markdown": `${page.path}.md` },
    },
    openGraph: { title, description: page.description, url: page.path },
  };
}

export function ContentPageView({ page }: { page: ContentPage }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col px-4 pt-6 pb-10 sm:px-6 sm:pt-20 sm:pb-12">
      <header className="w-full">
        <a
          href="/"
          className="text-[14px] font-medium text-[#666666] transition hover:text-[#171717]"
        >
          {SITE_NAME}
        </a>
        <h1 className="mt-3 text-[clamp(28px,5.3vw,44px)] leading-[1.15] font-semibold tracking-[-0.03em] text-[#171717]">
          {page.title}
        </h1>
        <p className="mt-2 max-w-xl text-[15px] leading-[1.6] text-[#666666]">
          {page.description}
        </p>
      </header>

      <article className="mt-10 w-full flex-1">
        <ContentSections sections={page.sections} />
        <p className="mt-10 text-[12px] text-[#8f8f8f]">
          Last updated <time dateTime={page.lastModified}>{page.lastModified}</time>
        </p>
      </article>

      <SiteFooter />
    </main>
  );
}
