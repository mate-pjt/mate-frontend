import Image from "next/image";
import Link from "next/link";

import { ButtonLink } from "@/components/ui/button";
import type { NewsCategory, NewsListQuery, NewsPage } from "@/data/news/contracts";
import { getNewsListHref } from "@/lib/news-list-url";

const categories = [null, "UPDATE", "NOTICE"] as const;
const categoryLabels = {
  all: "전체",
  UPDATE: "업데이트",
  NOTICE: "공지사항",
} as const;

const focusClass = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700";

function CategoryIcon({ category, small = false }: { category: NewsCategory | null; small?: boolean }) {
  const frame = "relative grid shrink-0 place-items-center " + (small ? "size-4" : "size-6");
  if (category === "UPDATE") {
    return (
      <span aria-hidden className={frame}>
        <Image alt="" className="h-auto w-5/6" height={20} src="/icon/24dp/news-update.svg" unoptimized width={20} />
        <Image
          alt=""
          className="absolute top-[25.29%] left-[33.11%] h-auto w-[41.89%]"
          height={12}
          src="/icon/24dp/news-update-hand.svg"
          unoptimized
          width={10}
        />
      </span>
    );
  }
  if (category === "NOTICE") {
    return (
      <span aria-hidden className={frame}>
        <span className="grid size-5/6 place-items-center overflow-hidden">
          <Image alt="" className="h-auto w-[77%] rotate-45" height={20} src="/icon/24dp/news-notice.svg" unoptimized width={15} />
        </span>
      </span>
    );
  }
  return (
    <span aria-hidden className={frame}>
      <Image alt="" height={24} src="/icon/24dp/mate.svg" unoptimized width={24} />
    </span>
  );
}

export function NewsCategories({ selected }: { selected: NewsCategory | null }) {
  return (
    <nav aria-label="메이트 소식 분류" className="flex flex-wrap gap-2 sm:gap-4">
      {categories.map((category) => {
        const isSelected = category === selected;
        const colors = isSelected ? "bg-grayscale-800 text-basic-white" : "bg-grayscale-50 text-grayscale-700 hover:bg-grayscale-100";
        return (
          <Link
            aria-current={isSelected ? "page" : undefined}
            className={"inline-flex min-h-11 items-center gap-1 whitespace-nowrap rounded-xl px-2.5 py-2 type-heading-9 text-[length:var(--font-size-body-sm)] sm:gap-2 sm:px-[18px] sm:py-2.5 sm:text-[length:var(--font-size-heading-9)] " + colors + " " + focusClass}
            href={getNewsListHref({ category, after: null })}
            key={category ?? "all"}
            prefetch={false}
          >
            <CategoryIcon category={category} />
            {categoryLabels[category ?? "all"]}
          </Link>
        );
      })}
    </nav>
  );
}

const kstDate = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function formatPublishedDate(value: string): string {
  return kstDate.formatToParts(new Date(value))
    .filter((part) => part.type !== "literal")
    .map((part) => part.value)
    .join(".");
}

export function NewsList({ page, query }: { page: NewsPage; query: NewsListQuery }) {
  return (
    <>
      {page.items.length ? (
        <ul aria-label="메이트 소식 목록">
          {page.items.map((item) => (
            <li className="rounded-2xl p-4 even:bg-grayscale-50" key={item.id}>
              <article className="flex min-w-0 flex-col gap-4">
                <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                  <span className={"inline-flex items-center gap-1 rounded-md px-2 py-1 type-body-6 " + (item.category === "UPDATE" ? "bg-primary-100 text-primary-800" : "bg-danger-surface text-grayscale-800")}>
                    <CategoryIcon category={item.category} small />
                    {categoryLabels[item.category]}
                  </span>
                  <time className="type-body-3 text-grayscale-700" dateTime={item.publishedAt}>{formatPublishedDate(item.publishedAt)}</time>
                </div>
                <div className="space-y-2 wrap-break-word">
                  <h2 className="type-heading-9 text-grayscale-800">{item.title}</h2>
                  {item.summary && <p className="type-body-3 text-grayscale-700">{item.summary}</p>}
                </div>
              </article>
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
            <ButtonLink className={"min-h-11 " + focusClass} href={getNewsListHref({ ...query, after: null })} prefetch={false} variant="tertiary">
              첫 페이지
            </ButtonLink>
          )}
          {page.nextCursor && (
            <ButtonLink className={"min-h-11 " + focusClass} href={getNewsListHref({ ...query, after: page.nextCursor })} prefetch={false} variant="tertiary">
              다음 페이지
            </ButtonLink>
          )}
        </nav>
      )}
    </>
  );
}
