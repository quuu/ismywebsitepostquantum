import { ContentPageView, contentPageMetadata } from "@/components/content-page";
import { ABOUT_PAGE } from "@/lib/site-content";

export const dynamic = "force-static";
export const metadata = contentPageMetadata(ABOUT_PAGE);

export default function Page() {
  return <ContentPageView page={ABOUT_PAGE} />;
}
