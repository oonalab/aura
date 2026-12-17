import { DocPage } from "@/components/shell/doc-page";
import { findPage, HOME_ID } from "@/lib/nav";
import { pageMetadata } from "@/lib/page-metadata";

const home = findPage(HOME_ID)!;

export const metadata = pageMetadata(home);

/** `/` is the Introduction page. */
export default function Home() {
  return <DocPage page={home} />;
}
