import { loadPage } from "@/lib/content";
import type { FlatPage } from "@/lib/nav";
import { OnThisPage } from "./on-this-page";
import { Pager } from "./pager";

const ARTICLE_ID = "article";

/** One documentation page: header, the MDX body (or a placeholder), the pager, and "On this page". */
export async function DocPage({ page }: { page: FlatPage }) {
  const { Content, meta } = await loadPage(page);
  const title = meta.title ?? page.title;
  const summary = meta.summary ?? page.summary;
  return (
    <div className="flex">
      <main id="content" className="min-w-0 flex-1 px-4 pt-10 pb-24 sm:px-8 lg:px-12 lg:pt-14">
        <article id={ARTICLE_ID} className="mx-auto w-full max-w-[48rem]">
          <header className="mb-10 flex flex-col gap-3">
            <p className="aura-label text-[11px]">{page.chapter.title}</p>
            <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h1>
            <p className="text-lg leading-relaxed text-pretty text-muted-foreground">{summary}</p>
          </header>
          {Content ? (
            <Content />
          ) : (
            <p className="aura-panel px-5 py-4 text-[15px] text-muted-foreground">This page is being written.</p>
          )}
          <Pager page={page} />
        </article>
      </main>
      <aside className="hidden w-60 shrink-0 xl:block">
        <div className="sticky top-14 max-h-[calc(100dvh-3.5rem)] overflow-y-auto px-6 pt-14 pb-10">
          <OnThisPage articleId={ARTICLE_ID} />
        </div>
      </aside>
    </div>
  );
}
