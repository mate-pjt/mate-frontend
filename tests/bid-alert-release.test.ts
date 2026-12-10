import { describe, expect, it, vi } from "vitest";

import type { BidAlertRelease, ReadBidAlertCardDetails } from "@/data/bid-alerts/contracts";
import { createHttpBidAlertsRepository } from "@/data/bid-alerts/http-repository";
import { createMockBidAlertsRepository } from "@/data/bid-alerts/mock-repository";
import type { BidNoticeCardDetails } from "@/data/bids/contracts";
import { createHttpClient } from "@/data/shared/http";
import { access, authentication, mockRuntime, ok } from "./helpers";

const empty = { total: 0, general: 0, corrected: 0, closed: 0, resultCompleted: 0 };
const baseUrl = "https://synthetic-bid-alert.test";
const releasePath = `${baseUrl}/api/v1/me/bid-notice-alert-releases`;

describe("공고 알림 해제 HTTP 계약", () => {
  it("SELECTED는 중복을 제거하고 서버의 실제 변경 수와 배지를 전달한다", async () => {
    const counts = { ...empty, total: 2, general: 1, closed: 1 };
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(ok({ releasedCount: 1, counts, ignored: true }));
    const repo = createHttpBidAlertsRepository(createHttpClient(baseUrl, fetcher));
    const result = await repo.releaseBidAlerts(access, { scope: "SELECTED", bidNoticeIds: [17, 20, 17] });
    expect(result).toEqual({ releasedCount: 1, counts });
    expect(fetcher).toHaveBeenCalledTimes(1);
    const [url, init] = fetcher.mock.calls[0];
    expect(url).toBe(releasePath);
    expect(init).toMatchObject({ method: "POST", body: JSON.stringify({ scope: "SELECTED", bidNoticeIds: [17, 20] }), credentials: "include", cache: "no-store" });
    expect(new Headers(init?.headers).has("Authorization")).toBe(true);
    expect(new Headers(init?.headers).has("Idempotency-Key")).toBe(false);
  });

  it("ALL은 ID 없이 한 번 요청하고 화면 밖 등록을 포함한 변경 수를 사용한다", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(ok({ releasedCount: 24, counts: empty }));
    const repo = createHttpBidAlertsRepository(createHttpClient(baseUrl, fetcher));
    await expect(repo.releaseBidAlerts(access, { scope: "ALL" })).resolves.toEqual({ releasedCount: 24, counts: empty });
    expect(fetcher.mock.calls.map(([, init]) => init?.body)).toEqual(['{"scope":"ALL"}']);
  });

  it.each([1, 1_000])("%i개 입력과 실제 변경 0건을 허용한다", async length => {
    const ids = Array.from({ length }, (_, index) => index + 1);
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(ok({ releasedCount: 0, counts: empty }));
    const repo = createHttpBidAlertsRepository(createHttpClient(baseUrl, fetcher));
    await expect(repo.releaseBidAlerts(access, { scope: "SELECTED", bidNoticeIds: ids })).resolves.toMatchObject({ releasedCount: 0 });
    expect(JSON.parse(String(fetcher.mock.calls[0][1]?.body)).bidNoticeIds).toEqual(ids);
  });

  it.each([
    ["빈 목록", { scope: "SELECTED", bidNoticeIds: [] }],
    ["중복 제거 전 1,001개", { scope: "SELECTED", bidNoticeIds: Array<number>(1_001).fill(1) }],
    ["문자열 ID", { scope: "SELECTED", bidNoticeIds: ["1"] }],
    ["소수 ID", { scope: "SELECTED", bidNoticeIds: [1.5] }],
    ["0 ID", { scope: "SELECTED", bidNoticeIds: [0] }],
    ["정밀도 범위 밖 ID", { scope: "SELECTED", bidNoticeIds: [Number.MAX_SAFE_INTEGER + 1] }],
    ["희소 배열", { scope: "SELECTED", bidNoticeIds: Array<number>(1) }],
    ["추가 키", { scope: "SELECTED", bidNoticeIds: [1], category: "GENERAL" }],
    ["ALL에 ID", { scope: "ALL", bidNoticeIds: [] }],
    ["정의되지 않은 범위", { scope: "PAGE" }],
  ])("%s 입력에서 보호 요청 전에 중단한다", async (_label, input) => {
    const fetcher = vi.fn<typeof fetch>();
    const getAccessToken = vi.fn(access.getAccessToken);
    const repo = createHttpBidAlertsRepository(createHttpClient(baseUrl, fetcher));
    await expect(repo.releaseBidAlerts({ ...access, getAccessToken }, input as BidAlertRelease)).rejects.toMatchObject({ status: 400 });
    expect(getAccessToken).not.toHaveBeenCalled();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it.each([
    { releasedCount: -1, counts: empty },
    { releasedCount: 2, counts: empty },
    { releasedCount: 1, counts: { ...empty, total: 1 } },
    { releasedCount: "1", counts: empty },
  ])("손상된 성공 응답을 완료로 판정하지 않는다", async body => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(ok(body));
    const repo = createHttpBidAlertsRepository(createHttpClient(baseUrl, fetcher));
    await expect(repo.releaseBidAlerts(access, { scope: "SELECTED", bidNoticeIds: [1] }))
      .rejects.toMatchObject({ code: "INVALID_BID_ALERT_RELEASE_RESULT" });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("401과 계정 충돌을 전달하며 POST를 다시 보내지 않는다", async () => {
    const refresh = vi.fn(async () => authentication());
    const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(ok(null, 401)).mockResolvedValueOnce(ok(null, 409));
    const repo = createHttpBidAlertsRepository(createHttpClient(baseUrl, fetcher));
    await expect(repo.releaseBidAlerts({ ...access, refresh }, { scope: "ALL" })).rejects.toMatchObject({ status: 401 });
    await expect(repo.releaseBidAlerts({ ...access, refresh }, { scope: "ALL" })).rejects.toMatchObject({ status: 409 });
    expect(refresh).not.toHaveBeenCalled();
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("토큰 대기 중 취소됐다면 POST를 전송하지 않는다", async () => {
    const abort = new AbortController();
    const fetcher = vi.fn<typeof fetch>();
    const getAccessToken = async () => { abort.abort(); return access.getAccessToken(); };
    const repo = createHttpBidAlertsRepository(createHttpClient(baseUrl, fetcher));
    await expect(repo.releaseBidAlerts({ ...access, getAccessToken }, { scope: "ALL" }, abort.signal))
      .rejects.toMatchObject({ name: "AbortError" });
    expect(fetcher).not.toHaveBeenCalled();
  });
});

const detail = (id: number, status: BidNoticeCardDetails["status"] = "NORMAL"): BidNoticeCardDetails => ({
  id: String(id), title: `합성 공고 ${id}`, noticeNumber: `SYN-${id}`, status,
  bidType: "construction", agency: null, contractMethod: null, estimatedPrice: null, bidBeginAt: null, bidCloseAt: null, openAt: null,
});
const read: ReadBidAlertCardDetails = async ids => ({
  items: [detail(1), detail(2, "REBID")].filter(item => ids.includes(Number(item.id))), incomplete: false,
});
const other = { ...access, getAccountKey: () => "2" };

describe("공고 알림 해제 mock 상태", () => {
  it("선택·재실행·전체 해제를 단건 상태와 공유하며 타계정과 비공개 등록을 구별한다", async () => {
    const runtime = mockRuntime();
    const single = createMockBidAlertsRepository(runtime);
    const repo = createMockBidAlertsRepository(runtime, read);
    for (const id of ["1", "2", "3"]) await single.activateBidNoticeAlert(access, id);
    await single.activateBidNoticeAlert(other, "1");
    await single.activateBidNoticeAlert(other, "4");
    const query = { category: null, page: 0, size: 20 } as const;
    expect((await repo.getBidAlertList(access, query)).counts.total).toBe(2);

    const selected = { scope: "SELECTED", bidNoticeIds: [1, 1, 4, 99] } as const;
    const counts = { ...empty, total: 1, corrected: 1 };
    await expect(repo.releaseBidAlerts(access, selected)).resolves.toEqual({ releasedCount: 1, counts });
    await expect(repo.releaseBidAlerts(access, selected)).resolves.toEqual({ releasedCount: 0, counts });
    await expect(single.getBidNoticeAlert(access, "1")).resolves.toMatchObject({ active: false });
    await expect(single.getBidNoticeAlert(access, "3")).resolves.toMatchObject({ active: true });
    await expect(repo.releaseBidAlerts(access, { scope: "ALL" })).resolves.toEqual({ releasedCount: 2, counts: empty });
    await expect(repo.getBidAlertList(access, query)).resolves.toMatchObject({ content: [], counts: empty });
    await expect(single.getBidNoticeAlert(other, "1")).resolves.toMatchObject({ active: true });
    await expect(single.getBidNoticeAlert(other, "4")).resolves.toMatchObject({ active: true });
  });

  it("공개 정보 실패 중에는 해제 상태를 일부만 저장하지 않는다", async () => {
    const runtime = mockRuntime();
    const single = createMockBidAlertsRepository(runtime);
    await single.activateBidNoticeAlert(access, "1");
    await single.activateBidNoticeAlert(access, "2");
    const repo = createMockBidAlertsRepository(runtime, async () => ({ items: [], incomplete: true }));
    await expect(repo.releaseBidAlerts(access, { scope: "SELECTED", bidNoticeIds: [1] })).rejects.toMatchObject({ status: 503 });
    await expect(single.getBidNoticeAlert(access, "1")).resolves.toMatchObject({ active: true });
  });

  it("공개 정보 조회 중 발생한 다른 단건 등록을 덮어쓰지 않는다", async () => {
    const runtime = mockRuntime();
    const single = createMockBidAlertsRepository(runtime);
    await single.activateBidNoticeAlert(access, "1");
    await single.activateBidNoticeAlert(access, "2");
    const repo = createMockBidAlertsRepository(runtime, async ids => {
      await single.activateBidNoticeAlert(access, "3");
      return read(ids);
    });
    await expect(repo.releaseBidAlerts(access, { scope: "SELECTED", bidNoticeIds: [1] })).rejects.toMatchObject({ code: "BID_ALERT_STATE_CHANGED" });
    await expect(single.getBidNoticeAlert(access, "1")).resolves.toMatchObject({ active: true });
    await expect(single.getBidNoticeAlert(access, "3")).resolves.toMatchObject({ active: true });
  });

  it("hybrid mock의 계정 교체에서 쓰기를 폐기하고 API 토큰을 요청하지 않는다", async () => {
    const runtime = { ...mockRuntime(), authSource: "api" as const };
    let accountKey = "1";
    const getAccessToken = vi.fn(access.getAccessToken);
    const scoped = { ...access, getAccessToken, getAccountKey: () => accountKey };
    const single = createMockBidAlertsRepository(runtime);
    await single.activateBidNoticeAlert(scoped, "1");
    await single.activateBidNoticeAlert(scoped, "2");
    const repo = createMockBidAlertsRepository(runtime, async ids => {
      accountKey = "2";
      return read(ids);
    });
    await expect(repo.releaseBidAlerts(scoped, { scope: "SELECTED", bidNoticeIds: [1] })).rejects.toMatchObject({ code: "ACCOUNT_CHANGED" });
    await expect(single.getBidNoticeAlert({ ...scoped, getAccountKey: () => "1" }, "1")).resolves.toMatchObject({ active: true });
    expect(getAccessToken).not.toHaveBeenCalled();
  });
});
