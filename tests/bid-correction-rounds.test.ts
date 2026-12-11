import { describe, expect, it, vi } from "vitest";

import type { BidCorrectionRoundsQuery } from "@/data/bids/contracts";
import { mapBidDetail } from "@/data/bids/detail-api-mapper";
import { createHttpBidDetailRepository } from "@/data/bids/detail-http-repository";
import { createMockBidRepository } from "@/data/bids/mock-repository";
import { bidDetailHref } from "@/lib/bid-detail-url";

import wire from "../tools/qa/bid-wire-fixtures.json";
import { ok, testNow } from "./helpers";

const endpoint = "https://api.example.test";
const noticeNo = "MOCK-WITH-HYPHENS";
const query: BidCorrectionRoundsQuery = { id: "202", sourceKey: { noticeNo, round: "002" } };
const historyFailed = { status: "error", data: null };

const current = {
  bidNoticeId: 202,
  bidNtceNo: noticeNo,
  bidNtceOrd: "002",
  noticeChangedAt: "2026-12-10T16:30:00Z",
  noticePublishedAt: "2026-12-01T09:00:00+09:00",
  current: true,
};
const first = {
  ...current,
  bidNoticeId: 201,
  bidNtceOrd: "000",
  noticeChangedAt: null,
  noticePublishedAt: null,
  current: false,
};

function repositoryReturning(items: unknown) {
  return createHttpBidDetailRepository(endpoint, async () => ok({ items }));
}

describe("공개 공고 차수 HTTP 계약", () => {
  it("공개 GET 한 건으로 조회하고 서버 순서와 원본 차수, 시간 출처를 보존한다", async () => {
    const newest = { ...current, bidNoticeId: 205, bidNtceOrd: "005", current: false };
    const fetcher = vi.fn(async () => ok({ items: [newest, current, first] }));
    const signal = new AbortController().signal;

    const result = await createHttpBidDetailRepository(endpoint, fetcher).getBidCorrectionRounds(query, signal);

    expect(fetcher).toHaveBeenCalledExactlyOnceWith(`${endpoint}/api/v1/bid-notices/202/correction-rounds`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      credentials: "omit",
      signal,
    });
    expect(result).toEqual({
      status: "ready",
      data: [
        { id: "205", sourceKey: { noticeNo, round: "005" }, current: false, changedOn: "2026.12.11", publishedOn: "2026.12.01" },
        { id: "202", sourceKey: { noticeNo, round: "002" }, current: true, changedOn: "2026.12.11", publishedOn: "2026.12.01" },
        { id: "201", sourceKey: { noticeNo, round: "000" }, current: false, changedOn: null, publishedOn: null },
      ],
    });
    expect(bidDetailHref("201")).toBe("/bids/201");
  });

  it("표시 번호 파싱 없이 상세의 원본 번호와 선행 0을 보존한다", () => {
    const detail = mapBidDetail({ ...wire.bidDetail, sourceKey: { bidNtceNo: noticeNo, bidNtceOrd: "002" } } as Parameters<typeof mapBidDetail>[0]);
    expect(detail.sourceKey).toEqual(query.sourceKey);
    expect(detail.noticeNumber).toBe(`${noticeNo}-002`);
  });

  it("비정규 차수 및 빈 차수 문자열을 서버 순서대로 유지한다", async () => {
    const items = [{ ...first, bidNtceOrd: "rev-A" }, current, { ...first, bidNoticeId: 203, bidNtceOrd: "" }];
    const result = await repositoryReturning(items).getBidCorrectionRounds(query);

    expect(result.data?.map(item => item.sourceKey.round)).toEqual(["rev-A", "002", ""]);
  });

  it("단일 차수와 정상 빈 목록을 실패와 구분한다", async () => {
    const single = await repositoryReturning([current]).getBidCorrectionRounds(query);
    expect(single.data?.map(item => [item.id, item.current])).toEqual([["202", true]]);
    expect(await repositoryReturning([]).getBidCorrectionRounds(query)).toEqual({ status: "ready", data: [] });
  });

  it.each([
    ["다른 원본 번호", [{ ...first, bidNtceNo: "OTHER" }, current]],
    ["다른 현재 차수", [first, { ...current, bidNtceOrd: "02" }]],
    ["현재 ID 없음", [first]],
    ["현재 ID의 current 거짓", [{ ...current, current: false }]],
    ["다른 ID의 current 참", [{ ...first, current: true }, current]],
    ["ID 중복", [first, first, current]],
    ["원본 차수 중복", [first, { ...first, bidNoticeId: 203 }, current]],
    ["문자열 ID", [current, { ...first, bidNoticeId: "201" }]],
    ["음수 ID", [current, { ...first, bidNoticeId: -1 }]],
    ["안전 정수 범위 초과", [current, { ...first, bidNoticeId: Number.MAX_SAFE_INTEGER + 1 }]],
    ["숫자 차수", [current, { ...first, bidNtceOrd: 0 }]],
    ["날짜 누락", [{ ...current, noticePublishedAt: undefined }]],
    ["손상된 날짜", [{ ...current, noticeChangedAt: "2026-02-30T12:00:00+09:00" }]],
    ["items 누락", undefined],
    ["items가 배열 아님", { item: current }],
  ])("%s은 목록 오류로 반환한다", async (_, items) => {
    expect(await repositoryReturning(items).getBidCorrectionRounds(query)).toEqual(historyFailed);
  });

  it.each([403, 404, 500])("%s에서 공개 목록 fallback 없이 구간 오류를 반환한다", async (code) => {
    const fetcher = vi.fn(async () => new Response(null, { status: code }));
    expect(await createHttpBidDetailRepository(endpoint, fetcher).getBidCorrectionRounds(query)).toEqual(historyFailed);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("연결 오류와 잘못된 요청 ID를 안전하게 처리한다", async () => {
    const fetcher = vi.fn(async () => { throw new Error("connection closed"); });
    const repository = createHttpBidDetailRepository(endpoint, fetcher);
    expect(await repository.getBidCorrectionRounds({ ...query, id: "202?ignored" })).toEqual(historyFailed);
    expect(fetcher).not.toHaveBeenCalled();
    expect(await repository.getBidCorrectionRounds(query)).toEqual(historyFailed);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});

describe("공개 공고 차수 mock 계약", () => {
  it("합성 공개 차수의 순서·대상 분류·현재 ID를 보존하고 미공개·삭제를 제외한다", async () => {
    const repository = createMockBidRepository(() => testNow, "correction-rounds");
    const sourceKey = { noticeNo: "MOCK-CORRECTION", round: "002" };
    const result = await repository.getBidCorrectionRounds({ id: "10006", sourceKey });
    expect(result.data?.map(item => [item.id, item.sourceKey.round, item.current])).toEqual([
      ["10003", "005", false],
      ["10006", "002", true],
      ["10012", "000", false],
    ]);
    expect(result.data?.at(-1)).toMatchObject({ changedOn: null, publishedOn: null });

    const baseQuery = { classificationNo: null, itemPage: 1, resultId: null, participantsPage: 1 };
    expect((await repository.getBidDetail({ ...baseQuery, id: "10006" }))?.bid.classifications).toEqual(["7"]);
    expect((await repository.getBidDetail({ ...baseQuery, id: "10012" }))?.bid.status).toBe("CANCELLED");
    for (const [id, round] of [["10015", "007"], ["10018", "009"]] as const) {
      expect(await repository.getBidDetail({ ...baseQuery, id })).toBeNull();
      expect(await repository.getBidCorrectionRounds({ id, sourceKey: { ...sourceKey, round } })).toEqual(historyFailed);
    }
  });

  it("기본 단일 차수와 명시적 부분 장애를 분리한다", async () => {
    const mockQuery = { id: "10003", sourceKey: { noticeNo: "MOCK-10003", round: "00" } };
    const base = await createMockBidRepository(() => testNow).getBidCorrectionRounds(mockQuery);
    expect(base.data?.map(item => item.id)).toEqual(["10003"]);
    expect(await createMockBidRepository(() => testNow, "partial-error").getBidCorrectionRounds(mockQuery)).toEqual(historyFailed);
  });
});
