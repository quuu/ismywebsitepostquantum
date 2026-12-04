import type { Metadata } from "next";
import { Scanner } from "@/components/scanner";
import { RichText } from "@/components/rich-text";
import { HOME_SECTIONS } from "@/lib/site-content";
import { homeJsonLd } from "@/lib/json-ld";

export const dynamic = "force-static";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    types: { "text/markdown": "/index.md" },
  },
};

const DESKTOP_AUTOFOCUS_SCRIPT = `(function(){try{if(window.matchMedia&&window.matchMedia('(hover: hover) and (pointer: fine)').matches){var el=document.getElementById('domain-input');var active=document.activeElement;if(el&&(!active||active===document.body||active===document.documentElement)){el.focus({preventScroll:true});if(el.value)el.setSelectionRange(el.value.length,el.value.length);}}}catch(e){}})();`;

// Escape "<" so the JSON can never close the script element early.
const JSON_LD = JSON.stringify(homeJsonLd()).replace(/</g, "\\u003c");

export default function HomePage() {
  return (
    <main>
      <Scanner>
        <section
          aria-label="How scoring works"
          className="mx-auto mt-12 grid w-full max-w-2xl grid-cols-1 gap-6 border-t border-[#eaeaea] pt-8 sm:mt-20 sm:grid-cols-3 sm:gap-8"
        >
          {HOME_SECTIONS.map((section) => (
            <div key={section.heading}>
              <h2 className="text-[13px] font-medium text-[#171717]">{section.heading}</h2>
              {section.blocks.map((block, i) =>
                typeof block === "string" ? (
                  <p key={i} className="mt-1.5 text-[13px] leading-[1.6] text-[#666666]">
                    <RichText text={block} />
                  </p>
                ) : null
              )}
            </div>
          ))}
        </section>
      </Scanner>
      <script dangerouslySetInnerHTML={{ __html: DESKTOP_AUTOFOCUS_SCRIPT }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON_LD }} />
    </main>
  );
}
