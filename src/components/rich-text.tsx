import { Fragment } from "react";
import type { ContentBlock, ContentSection } from "@/lib/site-content";

const INLINE_RE = /\[([^\]]+)\]\(([^)]+)\)|`([^`]+)`/g;

const LINK_CLASS =
  "text-[#171717] underline decoration-[#d4d4d4] underline-offset-2 transition hover:decoration-[#171717]";

/** Renders the Markdown subset used in site-content.ts: [text](url) links and `code` spans. */
export function RichText({ text }: { text: string }) {
  const nodes: React.ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE_RE)) {
    const index = match.index ?? 0;
    if (index > last) nodes.push(text.slice(last, index));
    const [, linkText, href, code] = match;
    if (code !== undefined) {
      nodes.push(
        <code key={index} className="font-mono text-[0.9em] text-[#171717]">
          {code}
        </code>
      );
    } else {
      const external = /^https?:\/\//.test(href);
      nodes.push(
        <a
          key={index}
          href={href}
          className={LINK_CLASS}
          {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
        >
          <RichText text={linkText} />
        </a>
      );
    }
    last = index + match[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return <>{nodes.map((n, i) => <Fragment key={i}>{n}</Fragment>)}</>;
}

export function ContentBlocks({
  blocks,
  className,
}: {
  blocks: ContentBlock[];
  className?: string;
}) {
  return (
    <>
      {blocks.map((block, i) =>
        typeof block === "string" ? (
          <p key={i} className={className}>
            <RichText text={block} />
          </p>
        ) : (
          <ul key={i} className={`list-disc space-y-1.5 pl-5 ${className ?? ""}`}>
            {block.items.map((item) => (
              <li key={item}>
                <RichText text={item} />
              </li>
            ))}
          </ul>
        )
      )}
    </>
  );
}

export function ContentSections({ sections }: { sections: ContentSection[] }) {
  return (
    <>
      {sections.map((section) => (
        <section key={section.heading} className="mt-10 border-t border-[#eaeaea] pt-8 first:mt-0">
          <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#171717]">
            {section.heading}
          </h2>
          <ContentBlocks
            blocks={section.blocks}
            className="mt-3 text-[15px] leading-[1.6] text-[#4d4d4d]"
          />
        </section>
      ))}
    </>
  );
}
