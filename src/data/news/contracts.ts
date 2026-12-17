export const newsPageSize = 10;

export type NewsCategory = "UPDATE" | "NOTICE";

export type NewsCursor = Readonly<{
  publishedAt: string;
  id: string;
}>;

export type NewsListQuery = Readonly<{
  category: NewsCategory | null;
  after: NewsCursor | null;
}>;

export type NewsItem = NewsCursor & Readonly<{
  category: NewsCategory;
  title: string;
  summary: string;
}>;

export type NewsDetail = NewsItem & Readonly<{
  body: string;
}>;

export type NewsPage = Readonly<{
  items: readonly NewsItem[];
  nextCursor: NewsCursor | null;
}>;

export type NewsRepository = {
  getNewsList(query: NewsListQuery, signal?: AbortSignal): Promise<NewsPage>;
  getNewsDetail(id: string, signal?: AbortSignal): Promise<NewsDetail | null>;
};

const publishedAtPattern = /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,9})?(?:Z|[+-](?:(?:0\d|1[0-7]):[0-5]\d|18:00))$/;
const maxNewsId = "9223372036854775807";

export function isNewsCategory(value: unknown): value is NewsCategory {
  return value === "UPDATE" || value === "NOTICE";
}

export function isNewsId(value: unknown): value is string {
  return typeof value === "string" && /^[1-9]\d{0,18}$/.test(value)
    && (value.length < maxNewsId.length || value <= maxNewsId);
}

export function readNewsCursor(publishedAt: unknown, id: unknown): NewsCursor | null {
  if (typeof publishedAt !== "string" || !publishedAtPattern.test(publishedAt)
    || !Number.isFinite(Date.parse(publishedAt))) return null;

  const day = publishedAt.slice(0, 10);
  if (new Date(day).toISOString().slice(0, 10) !== day) return null;

  if (!isNewsId(id)) return null;

  return { publishedAt, id };
}
