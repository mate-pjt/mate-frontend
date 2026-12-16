import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { UpArrowIcon } from "@/components/icons";
import { NewsCategories, NewsList } from "@/components/news/news-list";
import { isNewsCategory, type NewsListQuery, type NewsPage } from "@/data/news/contracts";
import { getNewsList } from "@/data/news/server";
import { createPublicPageMetadata } from "@/lib/metadata";
import { getNewsListHref, newsListPath, readNewsListQuery } from "@/lib/news-list-url";

const description = "메이트의 새로운 소식을 가장 빠르게 전해드려요!";

export const metadata: Metadata = createPublicPageMetadata({
  title: "메이트 소식",
  description,
  path: newsListPath,
});

const retryStyle = "inline-flex min-h-11 items-center rounded-lg bg-grayscale-50 px-4 type-body-2 text-grayscale-700 hover:bg-grayscale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700";

async function NewsResults({ query }: { query: NewsListQuery }) {
  let page: NewsPage;
  try {
    page = await getNewsList(query);
  } catch {
    return (
      <div className="space-y-3 py-12 text-center">
        <p className="type-body-3 text-grayscale-800" role="alert">메이트 소식을 불러오지 못했어요.</p>
        <a className={retryStyle} href={getNewsListHref(query)}>다시 시도하기</a>
      </div>
    );
  }

  return <NewsList page={page} query={query} />;
}

export default async function NewsListPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const selected = isNewsCategory(params.category) ? params.category : null;
  const query = readNewsListQuery(params);

  return (
    <div className="flex flex-1 flex-col pb-20 pt-[30px]">
      <div className="mx-auto w-[calc(100%-32px)] max-w-[1180px] sm:w-[calc(100%-48px)]">
        <header className="p-2">
          <h1 className="type-heading-1 text-grayscale-900">메이트 소식</h1>
          <p className="mt-2.5 type-heading-10 text-grayscale-700">{description}</p>
        </header>

        <div className="mt-8">
          <NewsCategories selected={selected} />
        </div>

        <div className="mt-6">
          {query ? (
            <Suspense
              fallback={<p className="py-12 text-center type-body-3 text-grayscale-700" role="status">메이트 소식을 불러오는 중입니다.</p>}
              key={getNewsListHref(query)}
            >
              <NewsResults query={query} />
            </Suspense>
          ) : (
            <div className="space-y-3 py-12 text-center">
              <p className="type-body-3 text-grayscale-800" role="alert">올바르지 않은 소식 목록 주소입니다.</p>
              <Link className={retryStyle} href={getNewsListHref({ category: selected, after: null })} prefetch={false}>첫 페이지</Link>
            </div>
          )}
        </div>
      </div>

      <a
        aria-label="페이지 상단으로 이동"
        className="ml-auto mr-4 mt-6 flex size-12 items-center justify-center rounded-full bg-grayscale-800 text-basic-white hover:bg-grayscale-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 sm:fixed sm:bottom-12 sm:right-12 sm:z-20 sm:m-0 sm:size-16"
        href="#top"
      >
        <UpArrowIcon aria-hidden className="size-6 sm:size-8" />
      </a>
    </div>
  );
}
