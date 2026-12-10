import { describe, expect, it, vi } from "vitest";

import { bidAlertCountKeys, bidAlertCategories, type BidAlertListQuery, type ReadBidAlertCardDetails } from "@/data/bid-alerts/contracts";
import { createHttpBidAlertsRepository } from "@/data/bid-alerts/http-repository";
import { createMockBidAlertsRepository } from "@/data/bid-alerts/mock-repository";
import type { BidNoticeCardDetails } from "@/data/bids/contracts";
import { createHttpBidDetailRepository } from "@/data/bids/detail-http-repository";
import { createHttpClient } from "@/data/shared/http";
import { bidAlertListPath, bidAlertListQuery } from "@/features/bids/bid-alert-list";
import wire from "../tools/qa/bid-wire-fixtures.json";
import { access, authentication, mockRuntime, ok, testNow } from "./helpers";

const registeredAt = new Date(testNow).toISOString();
const query: BidAlertListQuery = { category: null, page: 0, size: 2 };
const counts = { total: 5, general: 2, corrected: 1, closed: 1, resultCompleted: 1 };
const row = (bidNoticeId: number, category: (typeof bidAlertCategories)[number]) => ({
  bidNoticeId, category, bidNtceNo: `SYN-${bidNoticeId}`, bidNtceOrd: "00", noticeName: "합성 공고",
  status: "NORMAL", progressState: "OPEN", registeredAt, bidBeginAt: null, bidCloseAt: null, openAt: null,
  ignoredField: "목록 모델에 포함되지 않는 속성",
});
const response = {
  ...query, counts, totalElements: 5, totalPages: 3,
  content: [row(101, "RESULT_COMPLETED"), row(98, "GENERAL")],
};
const baseUrl = "https://synthetic-bid-alert.test";

describe("알림 설정 공고 HTTP 계약", () => {
  it("전체는 category를 생략한 인증 GET 한 건이며 서버 순서와 등록 시각을 보존한다", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(ok(response));
    const repo = createHttpBidAlertsRepository(createHttpClient(baseUrl, fetcher));
    const result = await repo.getBidAlertList(access, query);
    expect(fetcher).toHaveBeenCalledTimes(1);
    const [input, init] = fetcher.mock.calls[0];
    const url = new URL(String(input));
    expect(url.pathname).toBe("/api/v1/me/bid-notice-alerts");
    expect(Object.fromEntries(url.searchParams)).toEqual({ page: "0", size: "2" });
    expect(init).toMatchObject({ method: "GET", credentials: "include", cache: "no-store" });
    expect(new Headers(init?.headers).has("Authorization")).toBe(true);
    expect(result.content.map(item => item.bidNoticeId)).toEqual([101, 98]);
    expect(result.content[0]).toMatchObject({ noticeNumber: "SYN-101-00", registeredAt, bidCloseAt: null });
    expect(result.content[0]).not.toHaveProperty("ignoredField");
    expect(result.counts).toEqual(counts);
  });

  it.each(bidAlertCategories)("분류 %s의 페이지 총계와 전체 배지를 구분한다", async (category) => {
    const filter = { ...query, category };
    const totalElements = counts[bidAlertCountKeys[category]];
    const content = Array.from({ length: totalElements }, (_, index) => row(120 - index, category));
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(ok({ ...response, ...filter, totalElements, totalPages: 1, content }));
    const result = await createHttpBidAlertsRepository(createHttpClient(baseUrl, fetcher)).getBidAlertList(access, filter);
    expect(new URL(String(fetcher.mock.calls[0][0])).searchParams.get("category")).toBe(category);
    expect(result).toMatchObject({ category, totalElements, totalPages: 1, counts });
  });

  it("초과 페이지는 빈 content와 기존 건수, 0건은 0페이지다", async () => {
    const empty = { ...response, content: [], counts: { total: 0, general: 0, corrected: 0, closed: 0, resultCompleted: 0 }, totalPages: 0, totalElements: 0 };
    const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(ok({ ...response, page: 8, content: [] })).mockResolvedValueOnce(ok(empty));
    const repo = createHttpBidAlertsRepository(createHttpClient(baseUrl, fetcher));
    expect(await repo.getBidAlertList(access, { ...query, page: 8 })).toMatchObject({ content: [], page: 8, counts, totalPages: 3, totalElements: 5 });
    expect(await repo.getBidAlertList(access, query)).toEqual(empty);
  });

  it.each([
    ["중복 ID", { content: [row(99, "GENERAL"), row(99, "GENERAL")] }],
    ["잘못된 배지", { counts: { ...counts, total: 4 } }],
    ["다른 페이지", { page: 1 }],
    ["전체 요청에 분류 응답", { category: "GENERAL" }],
    ["필수 일시 누락", { content: [{ ...response.content[0], registeredAt: undefined }, response.content[1]] }],
    ["지원 범위 밖 ID", { content: [row(Number.MAX_SAFE_INTEGER + 1, "GENERAL"), response.content[1]] }],
  ])("%s 응답을 성공·빈 목록으로 처리하지 않는다", async (_label, malformed) => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(ok({ ...response, ...malformed }));
    const repo = createHttpBidAlertsRepository(createHttpClient(baseUrl, fetcher));
    await expect(repo.getBidAlertList(access, query)).rejects.toMatchObject({ code: "INVALID_BID_ALERT_LIST" });
  });

  it("재인증은 한 번만 하고 최종 401과 503을 각각 전달한다", async () => {
    const refresh = vi.fn(async () => authentication());
    const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(ok(null, 401)).mockResolvedValueOnce(ok(null, 401)).mockResolvedValueOnce(ok(null, 503));
    const repo = createHttpBidAlertsRepository(createHttpClient(baseUrl, fetcher));
    await expect(repo.getBidAlertList({ ...access, refresh }, query)).rejects.toMatchObject({ status: 401 });
    expect(refresh).toHaveBeenCalledTimes(1);
    await expect(repo.getBidAlertList(access, query)).rejects.toMatchObject({ status: 503 });
    expect(fetcher).toHaveBeenCalledTimes(3);
  });

  it("호출 전 취소와 유효하지 않은 조회 입력은 HTTP를 시작하지 않는다", async () => {
    const fetcher = vi.fn<typeof fetch>();
    const repo = createHttpBidAlertsRepository(createHttpClient(baseUrl, fetcher));
    const controller = new AbortController();
    controller.abort();
    await expect(repo.getBidAlertList(access, query, controller.signal)).rejects.toMatchObject({ name: "AbortError" });
    await expect(repo.getBidAlertList(access, { ...query, size: 101 })).rejects.toMatchObject({ code: "INVALID_BID_ALERT_QUERY" });
    expect(fetcher).not.toHaveBeenCalled();
  });
});

const notice = (id: number, fields: Partial<BidNoticeCardDetails> = {}): BidNoticeCardDetails => ({
  id: String(id), title: `가상 공고 ${id}`, noticeNumber: `MOCK-${id}`,
  bidType: "construction", agency: null, contractMethod: null, estimatedPrice: null,
  status: "NORMAL", bidBeginAt: null, bidCloseAt: null, openAt: null, ...fields,
});

describe("알림 설정 공고 mock 상태와 공개 공급원", () => {
  it("기존 단건 상태에서 공개된 공고만 정렬·분류·페이지한다", async () => {
    const runtime = mockRuntime();
    const existing = createMockBidAlertsRepository(runtime);
    for (const id of [1, 2, 3, 4, 5]) await existing.activateBidNoticeAlert(access, String(id));
    const fixtures = [
      notice(1), notice(2, { status: "REBID" }), notice(3, { status: "CANCELLED" }),
      notice(4, { status: "CANCELLED", resultAvailable: true }),
    ];
    const read = vi.fn<ReadBidAlertCardDetails>(async ids => ({ items: fixtures.filter(item => ids.includes(Number(item.id))), incomplete: false }));
    const repo = createMockBidAlertsRepository(runtime, read);
    const first = await repo.getBidAlertList(access, query);
    expect(first.counts).toEqual({ total: 4, general: 1, corrected: 1, closed: 1, resultCompleted: 1 });
    expect(first.content.map(item => [item.bidNoticeId, item.category])).toEqual([[4, "RESULT_COMPLETED"], [3, "CLOSED"]]);
    expect((await repo.getBidAlertList(access, { ...query, page: 1 })).content.map(item => item.bidNoticeId)).toEqual([2, 1]);
    expect((await repo.getBidAlertList(access, { ...query, category: "GENERAL" })).content.map(item => item.bidNoticeId)).toEqual([1]);
    await existing.deactivateBidNoticeAlert(access, "1");
    expect(await repo.getBidAlertList(access, query)).toMatchObject({ counts: { total: 3, general: 0 } });
    expect(await repo.getBidAlertList({ ...access, getAccountKey: () => "2" }, query)).toMatchObject({ counts: { total: 0 }, content: [] });
    expect(read.mock.calls[0][0]).toEqual([5, 4, 3, 2, 1]);
  });

  it("시각이 바뀌면 마감 분류를 다시 읽고 실패는 0건으로 바꾸지 않는다", async () => {
    let now = testNow;
    const runtime = mockRuntime(undefined, {}, () => now);
    const read = vi.fn<ReadBidAlertCardDetails>(async () => ({ items: [notice(1, { bidCloseAt: new Date(testNow + 1_000).toISOString() })], incomplete: false }));
    const repo = createMockBidAlertsRepository(runtime, read);
    await repo.activateBidNoticeAlert(access, "1");
    expect((await repo.getBidAlertList(access, query)).content[0].category).toBe("GENERAL");
    now += 1_000;
    expect((await repo.getBidAlertList(access, query)).content[0].category).toBe("CLOSED");
    read.mockResolvedValueOnce({ items: [], incomplete: true });
    await expect(repo.getBidAlertList(access, query)).rejects.toMatchObject({ status: 503 });
  });

  it("혼합 mock에서는 실제 토큰을 읽지 않고 늦게 완료한 이전 계정 응답을 버린다", async () => {
    const runtime = { ...mockRuntime(), authSource: "api" as const };
    let account = "1";
    const token = vi.fn(access.getAccessToken);
    const scoped = { ...access, getAccessToken: token, getAccountKey: () => account };
    const read: ReadBidAlertCardDetails = async () => {
      account = "2";
      return { items: [notice(1)], incomplete: false };
    };
    const repo = createMockBidAlertsRepository(runtime, read);
    await repo.activateBidNoticeAlert(scoped, "1");
    await expect(repo.getBidAlertList(scoped, query)).rejects.toMatchObject({ code: "ACCOUNT_CHANGED" });
    expect(token).not.toHaveBeenCalled();
    expect(await repo.getBidAlertList(scoped, query)).toMatchObject({ totalElements: 0 });
  });
});

it("공개 카드 조회는 상세 기본 GET만 발행하고 표시용 필드만 전달한다", async () => {
  const fetcher = vi.fn<typeof fetch>().mockResolvedValue(ok(wire.bidDetail));
  const repo = createHttpBidDetailRepository(baseUrl, fetcher);
  const result = await repo.getBidNoticeCardDetails("20001", false);
  expect(result).toMatchObject({ id: "20001", bidType: "construction", estimatedPrice: null });
  expect(result).not.toHaveProperty("agencies");
  expect(result).not.toHaveProperty("sourceUrl");
  expect(fetcher).toHaveBeenCalledExactlyOnceWith(`${baseUrl}/api/v1/bid-notices/20001`, {
    credentials: "omit", cache: "no-store", headers: { Accept: "application/json" },
  });
});

it("URL은 생략된 전체와 1부터 시작하는 페이지를 복원한다", () => {
  expect(bidAlertListQuery({})).toEqual({ category: null, page: 0, size: 20 });
  expect(bidAlertListQuery({ category: "GENERAL", page: "3" })).toEqual({ category: "GENERAL", page: 2, size: 20 });
  expect(bidAlertListQuery({ category: ["GENERAL", "CLOSED"], page: "2147483649" })).toEqual({ category: null, page: 0, size: 20 });
  expect(bidAlertListPath()).toBe("/my/bid-alerts");
  expect(bidAlertListPath("GENERAL", 2)).toBe("/my/bid-alerts?category=GENERAL&page=3");
});
