import { ContentPageView, contentPageMetadata } from "@/components/content-page";
import { CONTACT_PAGE } from "@/lib/site-content";

export const dynamic = "force-static";
export const metadata = contentPageMetadata(CONTACT_PAGE);

export default function Page() {
  return <ContentPageView page={CONTACT_PAGE} />;
}
