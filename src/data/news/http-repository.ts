import { isNewsCategory, isNewsId, newsPageSize, readNewsCursor, type NewsItem, type NewsRepository } from "./contracts";

type NewsWireCursor = {
  publishedAt?: unknown;
  id?: unknown;
};

type NewsWireItem = NewsWireCursor & {
  category?: unknown;
  title?: unknown;
  summary?: unknown;
};

type NewsWireResponse<Data> = {
  isSuccess?: boolean;
  code?: unknown;
  data?: Data;
};

type NewsWirePage = {
  items?: NewsWireItem[];
  nextCursor?: NewsWireCursor | null;
};

function invalidResponse(): never {
  throw new Error("메이트 소식 목록 응답을 확인할 수 없습니다.");
}

function parseNewsResponse<Data>(source: string): NewsWireResponse<Data> | null {
  // Wire IDs are int64. Preserve the digits used in detail and cursor URLs.
  return JSON.parse(source, (key, value: unknown, context?: { source?: string }) =>
    key === "id" && typeof value === "number"
      ? context?.source ?? (Number.isSafeInteger(value) ? String(value) : undefined)
      : value,
  ) as NewsWireResponse<Data> | null;
}

function readNewsItem(item: NewsWireItem | null | undefined): NewsItem | null {
  if (!item || !isNewsCategory(item.category) || typeof item.title !== "string" || item.title.trim() === ""
    || typeof item.summary !== "string") return null;

  const cursor = readNewsCursor(item.publishedAt, item.id);
  return cursor ? { ...cursor, category: item.category, title: item.title, summary: item.summary } : null;
}

export function createHttpNewsRepository(baseUrl: string, fetcher: typeof fetch = (...args) => fetch(...args)): NewsRepository {
  function get(url: URL, signal?: AbortSignal) {
    return fetcher(url, {
      headers: { Accept: "application/json" },
      credentials: "omit",
      cache: "no-store",
      signal,
    });
  }

  return {
    async getNewsList({ category, after }, signal) {
      const url = new URL(baseUrl + "/api/v1/news");
      if (category) url.searchParams.set("category", category);
      if (after) {
        url.searchParams.set("afterPublishedAt", after.publishedAt);
        url.searchParams.set("afterId", after.id);
      }

      const response = await get(url, signal);

      if (!response.ok) throw new Error("메이트 소식 목록을 불러오지 못했습니다.");

      const payload = parseNewsResponse<NewsWirePage>(await response.text());
      const page = payload?.data;
      if (payload?.isSuccess !== true || !page || !Array.isArray(page.items) || page.items.length > newsPageSize) {
        invalidResponse();
      }

      const seenIds = new Set<string>();
      const items = page.items.map((wireItem) => {
        const item = readNewsItem(wireItem);
        if (!item || (category && category !== item.category) || item.id === after?.id || seenIds.has(item.id)) {
          invalidResponse();
        }

        seenIds.add(item.id);
        return item;
      });

      if (page.nextCursor === null) return { items, nextCursor: null };

      const nextCursor = readNewsCursor(page.nextCursor?.publishedAt, page.nextCursor?.id);
      const last = items.at(-1);
      if (!nextCursor || items.length !== newsPageSize
        || nextCursor.id !== last?.id || nextCursor.publishedAt !== last?.publishedAt) invalidResponse();

      return { items, nextCursor };
    },

    async getNewsDetail(id, signal) {
      if (!isNewsId(id)) return null;

      const response = await get(new URL(baseUrl + "/api/v1/news/" + id), signal);
      if (response.status === 404) {
        const failure = parseNewsResponse(await response.text());
        if (failure?.isSuccess === false && failure.code === "NEWS002") return null;
      }
      if (!response.ok) throw new Error("메이트 소식 상세를 불러오지 못했습니다.");

      const payload = parseNewsResponse<NewsWireItem & { body?: unknown }>(await response.text());
      const item = readNewsItem(payload?.data);
      const body = payload?.data?.body;
      if (payload?.isSuccess !== true || !item || item.id !== id
        || typeof body !== "string" || body.trim() === "" || body.length > 20_000) {
        throw new Error("메이트 소식 상세 응답을 확인할 수 없습니다.");
      }

      return { ...item, body };
    },
  };
}
