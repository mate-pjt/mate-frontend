import { Suspense, type ReactNode } from "react";

import { newsListPath } from "@/lib/news-list-url";

import { NewsBackLink, NewsContextBackLink } from "./news-navigation";
import { NewsScrollToTop } from "./news-presentation";

export function NewsDetailFrame({ backHref, children }: { backHref?: string; children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col pb-20 pt-[18px]">
      <div className="mx-auto w-[calc(100%-32px)] max-w-[680px] sm:w-[calc(100%-48px)]">
        <div className="mb-8 sm:mb-10">
          {backHref ? <NewsBackLink href={backHref} /> : (
            <Suspense fallback={<NewsBackLink href={newsListPath} />}>
              <NewsContextBackLink />
            </Suspense>
          )}
        </div>
        {children}
      </div>
      <NewsScrollToTop />
    </div>
  );
}
