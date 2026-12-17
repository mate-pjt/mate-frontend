import Link from "next/link";

import { ButtonLink } from "@/components/ui/button";
import type { NewsCategory, NewsListQuery, NewsPage } from "@/data/news/contracts";
import { getNewsDetailHref, getNewsListHref } from "@/lib/news-list-url";

import { NewsDetailPending } from "./news-navigation";
import { NewsCategoryBadge, NewsCategoryIcon, NewsPublishedDate, newsCategoryLabels, newsFocusClass } from "./news-presentation";

const categories = [null, "UPDATE", "NOTICE"] as const;
export function NewsCategories({ selected }: { selected: NewsCategory | null }) {
  return (
    <nav aria-label="메이트 소식 분류" className="flex flex-wrap gap-2 sm:gap-4">
      {categories.map((category) => {
        const isSelected = category === selected;
        const colors = isSelected ? "bg-grayscale-800 text-basic-white" : "bg-grayscale-50 text-grayscale-700 hover:bg-grayscale-100";
        return (
          <Link
            aria-current={isSelected ? "page" : undefined}
            className={"inline-flex min-h-11 items-center gap-1 whitespace-nowrap rounded-xl px-2.5 py-2 type-heading-9 text-[length:var(--font-size-body-sm)] sm:gap-2 sm:px-[18px] sm:py-2.5 sm:text-[length:var(--font-size-heading-9)] " + colors + " " + newsFocusClass}
            href={getNewsListHref({ category, after: null })}
            key={category ?? "all"}
            prefetch={false}
          >
            <NewsCategoryIcon category={category} />
            {newsCategoryLabels[category ?? "all"]}
          </Link>
        );
      })}
    </nav>
  );
}

export function NewsList({ page, query }: { page: NewsPage; query: NewsListQuery }) {
  return (
    <>
      {page.items.length ? (
        <ul aria-label="메이트 소식 목록">
          {page.items.map((item) => (
            <li className="rounded-2xl even:bg-grayscale-50" key={item.id}>
              <Link
                aria-labelledby={`news-title-${item.id}`}
                className={"block rounded-2xl p-4 hover:bg-grayscale-100 " + newsFocusClass}
                href={getNewsDetailHref(item.id, query)}
                prefetch={false}
              >
                <article className="flex min-w-0 flex-col gap-4">
                  <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                    <NewsCategoryBadge category={item.category} />
                    <NewsPublishedDate publishedAt={item.publishedAt} />
                  </div>
                  <div className="space-y-2 wrap-break-word">
                    <h2 className="type-heading-9 text-grayscale-800" id={`news-title-${item.id}`}>{item.title}</h2>
                    {item.summary && <p className="type-body-3 text-grayscale-700">{item.summary}</p>}
                    <NewsDetailPending />
                  </div>
                </article>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-12 text-center type-body-3 text-grayscale-700" role="status">
          {query.after ? "이 페이지에 표시할 소식이 없습니다." : "아직 등록된 소식이 없습니다."}
        </p>
      )}

      {(query.after || page.nextCursor) && (
        <nav aria-label="메이트 소식 페이지" className="mt-6 flex flex-wrap justify-center gap-3">
          {query.after && (
            <ButtonLink className={"min-h-11 " + newsFocusClass} href={getNewsListHref({ ...query, after: null })} prefetch={false} variant="tertiary">
              첫 페이지
            </ButtonLink>
          )}
          {page.nextCursor && (
            <ButtonLink className={"min-h-11 " + newsFocusClass} href={getNewsListHref({ ...query, after: page.nextCursor })} prefetch={false} variant="tertiary">
              다음 페이지
            </ButtonLink>
          )}
        </nav>
      )}
    </>
  );
}
