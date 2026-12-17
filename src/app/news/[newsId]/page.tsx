import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { NewsDetailFrame } from "@/components/news/news-detail-frame";
import { NewsMarkdown } from "@/components/news/news-markdown";
import { NewsCategoryBadge, NewsPublishedDate, newsFocusClass } from "@/components/news/news-presentation";
import { isNewsId, type NewsDetail } from "@/data/news/contracts";
import { getNewsDetail } from "@/data/news/server";
import { getNewsDetailHref, getNewsListHref, readNewsListQuery } from "@/lib/news-list-url";

export const metadata: Metadata = { title: "메이트 소식" };

export default async function NewsDetailPage({ params, searchParams }: {
  params: Promise<{ newsId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ newsId }, values] = await Promise.all([params, searchParams]);
  if (!isNewsId(newsId)) notFound();

  const query = readNewsListQuery(values);
  const backHref = getNewsListHref(query);
  let detail: NewsDetail | null;
  try {
    detail = await getNewsDetail(newsId);
  } catch {
    return (
      <NewsDetailFrame backHref={backHref}>
        <h1 className="type-heading-3 text-grayscale-800">메이트 소식</h1>
        <p className="mt-3 type-body-3 text-grayscale-700" role="alert">소식 상세를 불러오지 못했어요.</p>
        <a
          className={"mt-4 inline-flex min-h-11 items-center rounded-lg bg-grayscale-50 px-4 type-body-2 text-grayscale-700 hover:bg-grayscale-100 " + newsFocusClass}
          href={getNewsDetailHref(newsId, query)}
        >
          다시 시도하기
        </a>
      </NewsDetailFrame>
    );
  }
  if (!detail) notFound();

  return (
    <NewsDetailFrame backHref={backHref}>
      <article className="min-w-0">
        <header className="mb-8 border-b border-grayscale-200 pb-8 wrap-break-word">
          <div className="flex flex-wrap items-center gap-2">
            <NewsCategoryBadge category={detail.category} />
            <NewsPublishedDate publishedAt={detail.publishedAt} />
          </div>
          <h1 className="mt-5 type-heading-3 text-grayscale-700">{detail.title}</h1>
          <p className="mt-3 type-body-3 text-grayscale-700">{detail.summary}</p>
        </header>
        <NewsMarkdown body={detail.body} />
      </article>
    </NewsDetailFrame>
  );
}
