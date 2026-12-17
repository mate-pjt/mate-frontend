import { isNewsCategory, readNewsCursor, type NewsListQuery } from "@/data/news/contracts";

export const newsListPath = "/news";

type SearchParams = Record<string, string | string[] | undefined>;

export function readNewsListQuery({ category, afterPublishedAt, afterId }: SearchParams): NewsListQuery | null {
  if (category !== undefined && !isNewsCategory(category)) return null;

  if (afterPublishedAt === undefined && afterId === undefined) return { category: category ?? null, after: null };

  const after = readNewsCursor(afterPublishedAt, afterId);
  return after ? { category: category ?? null, after } : null;
}

function getNewsHref(path: string, query: NewsListQuery | null): string {
  if (!query) return path;
  const { category, after } = query;
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (after) {
    params.set("afterPublishedAt", after.publishedAt);
    params.set("afterId", after.id);
  }
  return params.size ? path + "?" + params : path;
}

export function getNewsListHref(query: NewsListQuery | null): string {
  return getNewsHref(newsListPath, query);
}

export function getNewsDetailHref(id: string, query: NewsListQuery | null): string {
  return getNewsHref(newsListPath + "/" + encodeURIComponent(id), query);
}

export function getNewsReturnHref(params: Pick<URLSearchParams, "getAll">): string {
  function read(key: string) {
    const values = params.getAll(key);
    return values.length > 1 ? values : values[0];
  }

  return getNewsListHref(readNewsListQuery({
    category: read("category"),
    afterPublishedAt: read("afterPublishedAt"),
    afterId: read("afterId"),
  }));
}
