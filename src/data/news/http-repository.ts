import { isNewsCategory, newsPageSize, readNewsCursor, type NewsRepository } from "./contracts";

type NewsWireCursor = {
  publishedAt?: unknown;
  id?: unknown;
};

type NewsWireItem = NewsWireCursor & {
  category?: unknown;
  title?: unknown;
  summary?: unknown;
};

type NewsWireResponse = {
  isSuccess?: boolean;
  data?: {
    items?: NewsWireItem[];
    nextCursor?: NewsWireCursor | null;
  };
};

function invalidResponse(): never {
  throw new Error("메이트 소식 목록 응답을 확인할 수 없습니다.");
}

function parseNewsResponse(source: string): NewsWireResponse | null {
  // The wire IDs are int64. Capture their original digits before using them in cursor URLs.
  return JSON.parse(source, (key, value: unknown, context?: { source?: string }) =>
    key === "id" && typeof value === "number"
      ? context?.source ?? (Number.isSafeInteger(value) ? String(value) : undefined)
      : value,
  ) as NewsWireResponse | null;
}

export function createHttpNewsRepository(baseUrl: string, fetcher: typeof fetch = (...args) => fetch(...args)): NewsRepository {
  return {
    async getNewsList({ category, after }, signal) {
      const url = new URL(baseUrl + "/api/v1/news");
      if (category) url.searchParams.set("category", category);
      if (after) {
        url.searchParams.set("afterPublishedAt", after.publishedAt);
        url.searchParams.set("afterId", after.id);
      }

      const response = await fetcher(url, {
        headers: { Accept: "application/json" },
        credentials: "omit",
        cache: "no-store",
        signal,
      });

      if (!response.ok) throw new Error("메이트 소식 목록을 불러오지 못했습니다.");

      const payload = parseNewsResponse(await response.text());
      const page = payload?.data;
      if (payload?.isSuccess !== true || !page || !Array.isArray(page.items) || page.items.length > newsPageSize) {
        invalidResponse();
      }

      const seenIds = new Set<string>();
      const items = page.items.map((item) => {
        const cursor = readNewsCursor(item?.publishedAt, item?.id);
        if (!cursor || !isNewsCategory(item.category) || (category && category !== item.category)
          || typeof item.title !== "string" || item.title.trim() === "" || typeof item.summary !== "string"
          || cursor.id === after?.id || seenIds.has(cursor.id)) invalidResponse();

        seenIds.add(cursor.id);
        return { ...cursor, category: item.category, title: item.title, summary: item.summary };
      });

      if (page.nextCursor === null) return { items, nextCursor: null };

      const nextCursor = readNewsCursor(page.nextCursor?.publishedAt, page.nextCursor?.id);
      const last = items.at(-1);
      if (!nextCursor || items.length !== newsPageSize
        || nextCursor.id !== last?.id || nextCursor.publishedAt !== last?.publishedAt) invalidResponse();

      return { items, nextCursor };
    },
  };
}
