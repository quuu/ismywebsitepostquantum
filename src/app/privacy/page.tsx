import { ContentPageView, contentPageMetadata } from "@/components/content-page";
import { PRIVACY_PAGE } from "@/lib/site-content";

export const dynamic = "force-static";
export const metadata = contentPageMetadata(PRIVACY_PAGE);

export default function Page() {
  return <ContentPageView page={PRIVACY_PAGE} />;
}
