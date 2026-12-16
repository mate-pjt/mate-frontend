import { isNewsCategory, readNewsCursor, type NewsListQuery } from "@/data/news/contracts";

export const newsListPath = "/news";

type SearchParams = Record<string, string | string[] | undefined>;

export function readNewsListQuery({ category, afterPublishedAt, afterId }: SearchParams): NewsListQuery | null {
  if (category !== undefined && !isNewsCategory(category)) return null;

  if (afterPublishedAt === undefined && afterId === undefined) return { category: category ?? null, after: null };

  const after = readNewsCursor(afterPublishedAt, afterId);
  return after ? { category: category ?? null, after } : null;
}

export function getNewsListHref({ category, after }: NewsListQuery): string {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (after) {
    params.set("afterPublishedAt", after.publishedAt);
    params.set("afterId", after.id);
  }
  return params.size ? newsListPath + "?" + params : newsListPath;
}
