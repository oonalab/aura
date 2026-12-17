import { notFound } from "next/navigation";
import { DocPage } from "@/components/shell/doc-page";
import { findPage, HOME_ID, PAGES } from "@/lib/nav";
import { pageMetadata } from "@/lib/page-metadata";

interface Params {
  params: Promise<{ slug: string[] }>;
}

export const dynamicParams = false;

/** Every page in the nav, except the Introduction, which lives at `/`. */
export function generateStaticParams() {
  return PAGES.filter((page) => page.id !== HOME_ID).map((page) => ({ slug: [page.id] }));
}

const resolve = async ({ params }: Params) => {
  const { slug } = await params;
  const page = slug.length === 1 && slug[0] !== HOME_ID ? findPage(slug[0]) : undefined;
  return page ?? notFound();
};

export async function generateMetadata(props: Params) {
  return pageMetadata(await resolve(props));
}

export default async function Page(props: Params) {
  return <DocPage page={await resolve(props)} />;
}
