import { describe, expect, it, vi } from "vitest";

import type { NewsListQuery } from "@/data/news/contracts";
import { createHttpNewsRepository } from "@/data/news/http-repository";
import { createMockNewsRepository } from "@/data/news/mock-repository";
import { getNewsDetailHref, getNewsListHref, getNewsReturnHref, readNewsListQuery } from "@/lib/news-list-url";

const firstPage: NewsListQuery = { category: null, after: null };
const publishedAt = "2026-05-25T03:55:31.123456789+09:00";
const largeId = "9223372036854775807";

function responseItems(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    id: 100 - index,
    publishedAt,
    category: "UPDATE",
    title: '제목 <strong>그대로</strong> "id": 42',
    summary: "카드 요약",
    body: "목록에 전달하지 않는 본문",
  }));
}

describe("메이트 소식 목록 URL", () => {
  it("전체·분류 첫 페이지와 원래 분류·커서의 복원 주소를 만든다", () => {
    const query = { category: "NOTICE", after: { publishedAt, id: largeId } } as const;
    const url = new URL(getNewsListHref(query), "https://example.test");

    expect(url.pathname).toBe("/news");
    expect(readNewsListQuery(Object.fromEntries(url.searchParams))).toEqual(query);
    expect(getNewsListHref({ ...query, after: null })).toBe("/news?category=NOTICE");
    expect(getNewsListHref(firstPage)).toBe("/news");
    expect(readNewsListQuery({})).toEqual(firstPage);
  });

  it("상세 URL에 목록의 분류·커서만 넣고 정밀도 손실 없이 복원한다", () => {
    const query = { category: "NOTICE", after: { publishedAt, id: largeId } } as const;
    const detail = new URL(getNewsDetailHref(largeId, query), "https://example.test");
    expect(detail.pathname).toBe("/news/" + largeId);
    detail.searchParams.set("returnTo", "https://unrelated.test");
    expect(getNewsReturnHref(detail.searchParams)).toBe(getNewsListHref(query));
    expect(getNewsDetailHref(largeId, null)).toBe("/news/" + largeId);
  });

  it.each(["", "returnTo=//unrelated.test", "category=NOTICE&category=UPDATE", "afterId=1"])(
    "복귀 문맥이 없거나 잘못되면 기본 목록으로 돌아간다 (%s)",
    (params) => expect(getNewsReturnHref(new URLSearchParams(params))).toBe("/news"),
  );

  it.each([
    { category: "ALL" },
    { category: ["UPDATE", "NOTICE"] },
    { afterId: "1" },
    { afterPublishedAt: publishedAt },
    { afterId: ["1", "2"], afterPublishedAt: publishedAt },
    { afterId: "0", afterPublishedAt: publishedAt },
    { afterId: "9223372036854775808", afterPublishedAt: publishedAt },
    { afterId: "1", afterPublishedAt: "2026-02-29T00:00:00Z" },
    { afterId: "1", afterPublishedAt: "2026-05-25T24:00:00Z" },
    { afterId: "1", afterPublishedAt: "2026-05-25T00:00:00" },
  ])("잘못된 분류나 커서에서 조회를 준비하지 않는다 (%j)", (params) => {
    expect(readNewsListQuery(params)).toBeNull();
  });
});

describe("공개 메이트 소식 HTTP 계약", () => {
  it("전체·분류는 필요한 쿼리만 보낸다. 쿠키와 토큰을 보내거나 응답을 캐싱하지 않는다", async () => {
    const fetcher = vi.fn<typeof fetch>().mockImplementation(async () =>
      Response.json({ isSuccess: true, data: { items: [], nextCursor: null } }),
    );
    const repo = createHttpNewsRepository("https://example.test/service", fetcher);
    const signal = new AbortController().signal;

    await expect(repo.getNewsList(firstPage, signal)).resolves.toEqual({ items: [], nextCursor: null });
    await repo.getNewsList({ category: "NOTICE", after: { publishedAt, id: largeId } }, signal);

    const [[first, options], [later]] = fetcher.mock.calls;
    expect(String(first)).toBe("https://example.test/service/api/v1/news");
    expect(options).toMatchObject({ headers: { Accept: "application/json" }, credentials: "omit", cache: "no-store", signal });
    expect(Object.fromEntries(new Headers(options?.headers))).toEqual({ accept: "application/json" });
    expect(Object.fromEntries(new URL(String(later)).searchParams)).toEqual({
      category: "NOTICE", afterPublishedAt: publishedAt, afterId: largeId,
    });
  });

  it("10건의 서버 순서와 int64 ID·원래 발행 시각을 보존하고 목록 필드만 노출한다", async () => {
    const items = responseItems(10);
    const text = JSON.stringify({
      isSuccess: true,
      data: { items: [...items.slice(0, -1), { ...items[9], id: largeId }], nextCursor: { id: largeId, publishedAt } },
    }).replaceAll('"' + largeId + '"', largeId);
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(text));
    const repo = createHttpNewsRepository("https://example.test", fetcher);

    const page = await repo.getNewsList({ category: "UPDATE", after: null });

    expect(page.items.map((item) => item.id)).toEqual(["100", "99", "98", "97", "96", "95", "94", "93", "92", largeId]);
    expect(page.nextCursor).toEqual({ publishedAt, id: largeId });
    expect(page.items[0]).toEqual({
      id: "100", publishedAt, category: "UPDATE", title: items[0].title, summary: "카드 요약",
    });
  });

  it.each([
    { items: responseItems(11), nextCursor: null },
    { items: responseItems(1), nextCursor: { id: 100, publishedAt } },
    { items: responseItems(10), nextCursor: { id: 999, publishedAt } },
    { items: [{ ...responseItems(1)[0], category: "NOTICE" }], nextCursor: null },
    { items: [{ ...responseItems(1)[0], id: -1 }], nextCursor: null },
    { items: [responseItems(1)[0], responseItems(1)[0]], nextCursor: null },
    { items: [], nextCursor: undefined },
  ])("형식과 분류가 다른 응답을 빈 목록으로 처리하지 않는다", async (data) => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ isSuccess: true, data }));
    const repo = createHttpNewsRepository("https://example.test", fetcher);
    await expect(repo.getNewsList({ category: "UPDATE", after: null })).rejects.toThrow("목록 응답");
  });

  it("장애 또는 실패 wrapper의 데이터를 사용하지 않는다", async () => {
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(Response.json({ isSuccess: false, data: { items: [], nextCursor: null } }));
    const repo = createHttpNewsRepository("https://example.test", fetcher);

    await expect(repo.getNewsList(firstPage)).rejects.toThrow();
    await expect(repo.getNewsList(firstPage)).rejects.toThrow();
  });
});

describe("공개 메이트 소식 상세 HTTP 계약", () => {
  const item = { ...responseItems(1)[0], id: largeId, body: "## 본문\n\n[링크](/qna)" };

  it("정확한 int64 식별자로 비인증 단건 조회하고 승인된 필드만 응답에서 복사한다", async () => {
    const data = { ...item, privateField: "fixture" };
    const text = JSON.stringify({ isSuccess: true, data }).replace('"' + largeId + '"', largeId);
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(text));
    const repo = createHttpNewsRepository("https://example.test/service", fetcher);
    const signal = new AbortController().signal;

    await expect(repo.getNewsDetail(largeId, signal)).resolves.toEqual(item);
    const [url, options] = fetcher.mock.calls[0];
    expect(String(url)).toBe("https://example.test/service/api/v1/news/" + largeId);
    expect(options).toEqual({ headers: { Accept: "application/json" }, credentials: "omit", cache: "no-store", signal });
  });

  it.each(["0", "-1", "01", "1\n", "unrelated", "1/2", "9223372036854775808"])(
    "올바르지 않은 ID는 전송하지 않는다 (%j)",
    async (id) => {
      const fetcher = vi.fn<typeof fetch>();
      await expect(createHttpNewsRepository("https://example.test", fetcher).getNewsDetail(id)).resolves.toBeNull();
      expect(fetcher).not.toHaveBeenCalled();
    },
  );

  it("뉴스 부재와 게이트웨이·권한·서버 오류를 구분한다", async () => {
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ isSuccess: false, code: "NEWS002" }, { status: 404 }))
      .mockResolvedValueOnce(Response.json({ isSuccess: false, code: "UNRELATED" }, { status: 404 }))
      .mockResolvedValueOnce(new Response(null, { status: 403 }))
      .mockResolvedValueOnce(new Response(null, { status: 503 }));
    const repo = createHttpNewsRepository("https://example.test", fetcher);

    await expect(repo.getNewsDetail(largeId)).resolves.toBeNull();
    await expect(repo.getNewsDetail(largeId)).rejects.toThrow("상세를 불러오지");
    await expect(repo.getNewsDetail(largeId)).rejects.toThrow("상세를 불러오지");
    await expect(repo.getNewsDetail(largeId)).rejects.toThrow("상세를 불러오지");
  });

  it.each([
    { ...item, id: "1" },
    { ...item, publishedAt: "2026-02-29T00:00:00Z" },
    { ...item, body: "" },
    { ...item, body: null },
    { ...item, body: "x".repeat(20_001) },
  ])("다른 ID나 올바르지 않은 상세 응답을 거부한다", async (data) => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ isSuccess: true, data }));
    await expect(createHttpNewsRepository("https://example.test", fetcher).getNewsDetail(largeId)).rejects.toThrow("상세 응답");
  });
});

describe("공개 소식 목업", () => {
  it("커서 경계에서 동일 발행 시각의 더 작은 ID를 다음 페이지에 표시한다", async () => {
    const repo = createMockNewsRepository("default");
    const initial = await repo.getNewsList(firstPage);
    const later = await repo.getNewsList({ ...firstPage, after: initial.nextCursor });
    const final = await repo.getNewsList({ ...firstPage, after: later.nextCursor });

    expect(initial.items).toHaveLength(10);
    expect(later.items).toHaveLength(10);
    expect(final.items).toHaveLength(4);
    expect(final.nextCursor).toBeNull();
    expect(later.items[0].publishedAt).toBe(initial.nextCursor?.publishedAt);
    expect(later.items[0].id).toBe(String(Number(initial.nextCursor?.id) - 1));
    expect(new Set([...initial.items, ...later.items, ...final.items].map((item) => item.id)).size).toBe(24);
  });

  it.each(["UPDATE", "NOTICE"] as const)("필터 %s를 페이지 자르기 전에 적용한다", async (category) => {
    const repo = createMockNewsRepository("default");
    const initial = await repo.getNewsList({ category, after: null });
    const final = await repo.getNewsList({ category, after: initial.nextCursor });

    expect(initial.items).toHaveLength(10);
    expect(final.items).toHaveLength(2);
    expect([...initial.items, ...final.items].every((item) => item.category === category)).toBe(true);
    expect(final.nextCursor).toBeNull();
  });

  it("빈 목록과 오류 재현을 구분한다", async () => {
    await expect(createMockNewsRepository("empty").getNewsList(firstPage)).resolves.toEqual({ items: [], nextCursor: null });
    await expect(createMockNewsRepository("error").getNewsList(firstPage)).rejects.toThrow();
  });

  it("같은 합성 상세를 찾고 빈 공급원, 없는 글, 장애를 구분한다", async () => {
    const repo = createMockNewsRepository("default");
    const { items: [item] } = await repo.getNewsList(firstPage);

    await expect(repo.getNewsDetail(item.id)).resolves.toMatchObject({ ...item, body: expect.any(String) });
    await expect(repo.getNewsDetail(largeId)).resolves.toBeNull();
    await expect(createMockNewsRepository("empty").getNewsDetail(item.id)).resolves.toBeNull();
    await expect(createMockNewsRepository("error").getNewsDetail(item.id)).rejects.toThrow();
  });
});
