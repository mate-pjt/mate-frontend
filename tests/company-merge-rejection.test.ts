import { describe, expect, it, vi } from "vitest";

import { mapCompanyMergeCase } from "@/data/company/company-merge-api";
import { canSubmitCompanyMerge, normalizeCompanyMergeAction, type CompanyMergeCase } from "@/data/company/contracts";
import { createHttpCompanyRepository } from "@/data/company/http-repository";
import { createMockCompanyRepository } from "@/data/company/mock-repository";
import { memoryStorage } from "@/data/mock/store";
import { createHttpClient } from "@/data/shared/http";
import { CompanyMergeUnconfirmed, companyMergeReference, loadCompanyMerge, submitCurrentCompanyMerge } from "@/features/company/company-merge";
import { access, mockRuntime, ok, testNow } from "./helpers";

const reviewer = { ...access, getAccountKey: () => "2" };
const reviewPermission = ["COMPANY_MERGE_REVIEW"];
const actor = { companyId: 7001, membershipId: 9101, permissionCodes: reviewPermission };
const signal = () => new AbortController().signal;
const current = () => true;
const reason = "합성 거절 사유";
const reject = { kind: "reject", reason: " " + reason + " " } as const;
const rejectedAt = new Date(testNow).toISOString();
const appealDueAt = new Date(testNow + 3 * 86_400_000).toISOString();
const path = "http://test/api/v1/companies/7001/merge-cases/9402";
const open = {
  caseId: 9402, type: "CROSS_COMPANY", status: "REVIEW_PENDING", sourceCompanyId: 7002, sourceCompanyName: "가상 원본",
  verifiedCompanyId: 7001, verifiedCompanyName: "가상 인증", revision: 5, reviewRequested: true,
  reviewOpening: { origin: "SOURCE_REQUEST", openedAt: rejectedAt }, requestMessage: "가상 신청 메시지",
  members: [], manualSettingsDecision: "PENDING",
  actions: { canReview: true, canReject: true, representativeApprovalState: "NOT_REQUIRED" },
};

function refused(overrides: Record<string, unknown> = {}) {
  return {
    ...open, status: "REJECTED", revision: 6, rejectionOrigin: "TARGET_REVIEW_REJECTED", rejectionReason: reason,
    rejectedAt, appealDueAt, actions: { canAppeal: true }, ...overrides,
  };
}

function harness() {
  let writes = 0;
  let before = open as Record<string, unknown>;
  let posted = ok(refused());
  let after = ok(refused());
  const fetcher = vi.fn<typeof fetch>(async (url, options) => {
    if (url === path && options?.method === "GET") return writes ? after.clone() : ok(before);
    if (url === path + "/rejection" && options?.method === "POST") { writes += 1; return posted.clone(); }
    throw new Error("합성 사건 경로가 달라졌어요.");
  });
  const repository = createHttpCompanyRepository(createHttpClient("http://test", fetcher));
  repository.getCompanyTeamContext = vi.fn().mockResolvedValue({ companyId: actor.companyId });
  repository.getCurrentCompanyPermissions = vi.fn().mockResolvedValue(actor);
  const reference = companyMergeReference({ status: "case", value: mapCompanyMergeCase(open, actor.companyId), actor });
  return {
    repository, fetcher, reference,
    before: (value: Record<string, unknown>) => { before = value; },
    post: (response: Response) => { posted = response; },
    after: (response: Response) => { after = response; },
    submit: () => submitCurrentCompanyMerge(reviewer, signal(), current, reference, reject, repository),
  };
}

describe("인증 회사의 통합 사건 거절", () => {
  it("동일 사건을 기준으로 권한과 revision 확인, 정규화된 POST 한 번, 정확한 상세 재조회 순으로 확인한다", async () => {
    const env = harness();
    expect(await env.submit()).toMatchObject({ status: "case", value: {
      status: "REJECTED", rejectionOrigin: "TARGET_REVIEW_REJECTED", revision: 6, rejectedAt, appealDueAt, rejectionReason: null, finalizedAt: null,
    } });
    expect(env.fetcher.mock.calls.map(([url, options]) => [url, options?.method, options?.body])).toEqual([
      [path, "GET", undefined],
      [path + "/rejection", "POST", JSON.stringify({ expectedRevision: 5, reason })],
      [path, "GET", undefined],
    ]);
  });

  it("거절 직후 같은 거절의 이의접수가 조회되면 최신 상태를 유지한다", async () => {
    const env = harness();
    env.after(ok(refused({ status: "APPEAL_SUBMITTED", revision: 7, appealSubmittedAt: rejectedAt })));
    expect(await env.submit()).toMatchObject({ status: "case", value: { status: "APPEAL_SUBMITTED", revision: 7 } });
  });

  it.each(["REJECTED", "FINALIZED", "VERIFICATION_CANCELLED", "CLEANUP_PENDING"] as const)("%s 사건에는 전송하지 않는다", async status => {
    const env = harness();
    env.before({ ...open, status, finalizedAt: status === "FINALIZED" ? rejectedAt : null });
    await expect(env.submit()).rejects.toMatchObject({ status: 403 });
    expect(env.fetcher.mock.calls.map(([, options]) => options?.method)).toEqual(["GET"]);
  });

  it.each([
    { reviewOpening: null, reviewRequested: false, requestRound: { status: "WITHDRAWN" } },
    { actions: { ...open.actions, canReject: false } },
    { actions: { ...open.actions, canReject: null } },
    { actions: { ...open.actions, canReview: false } },
  ])("검토 개시와 두 서버 권한이 확인되지 않으면 전송하지 않는다 (%j)", async changes => {
    const env = harness();
    env.before({ ...open, ...changes });
    await expect(env.submit()).rejects.toMatchObject({ status: 403 });
    expect(env.fetcher).toHaveBeenCalledTimes(1);
  });

  it("같은 회사의 기존 인증 검토와 원본 회사에는 거절 명령을 제공하지 않는다", () => {
    const inPlace = mapCompanyMergeCase({
      ...open, type: "IN_PLACE_MEMBER_REVIEW", sourceCompanyId: 7001, manualSettingsDecision: "NOT_APPLICABLE",
    }, 7001);
    expect(canSubmitCompanyMerge(inPlace, 7001, reviewPermission, "reject")).toBe(false);
    expect(canSubmitCompanyMerge(mapCompanyMergeCase(open, 7002), 7002, reviewPermission, "reject")).toBe(false);
  });

  it("stale revision과 권한 회수는 거절 POST 전 확인한다", async () => {
    const stale = harness();
    stale.before({ ...open, revision: 6 });
    await expect(stale.submit()).rejects.toMatchObject({ status: 409 });
    expect(stale.fetcher).toHaveBeenCalledTimes(1);
    const removed = harness();
    vi.mocked(removed.repository.getCurrentCompanyPermissions)
      .mockResolvedValueOnce(actor).mockResolvedValueOnce({ ...actor, permissionCodes: [] });
    await expect(removed.submit()).rejects.toMatchObject({ status: 403 });
    expect(removed.fetcher).toHaveBeenCalledTimes(1);
  });

  it("401과 409에서 쓰기를 자동 반복하지 않는다", async () => {
    for (const status of [401, 409]) {
      const env = harness();
      env.post(ok(null, status));
      await expect(env.submit()).rejects.toMatchObject({ status });
      expect(env.fetcher.mock.calls.map(([, options]) => options?.method)).toEqual(["GET", "POST"]);
    }
  });

  it.each([
    { rejectionOrigin: "SOURCE_PROPOSAL_DECLINED" }, { revision: 5 }, { revision: 7 },
    { rejectedAt: null }, { appealDueAt: null }, { appealDueAt: rejectedAt }, { status: "REVIEW_PENDING", actions: open.actions },
  ])("확정할 수 없는 저장 응답은 완료로 처리하지 않는다 (%j)", async changes => {
    const env = harness();
    env.post(ok(refused(changes)));
    await expect(env.submit()).rejects.toBeInstanceOf(CompanyMergeUnconfirmed);
    expect(env.fetcher).toHaveBeenCalledTimes(2);
  });

  it.each([
    { caseId: 9403 }, { revision: 5, status: "REVIEW_PENDING" }, { rejectedAt: appealDueAt },
    { status: "VERIFICATION_CANCELLED" }, { rejectionOrigin: "SOURCE_PROPOSAL_DECLINED" },
  ])("저장 뒤 다른 사건이나 다른 결과는 완료를 확정할 수 없다 (%j)", async changes => {
    const env = harness();
    env.after(ok(refused(changes)));
    await expect(env.submit()).rejects.toBeInstanceOf(CompanyMergeUnconfirmed);
    expect(env.fetcher).toHaveBeenCalledTimes(3);
  });

  it("저장 응답 유실 뒤 명시 재조회는 최신 상태를 읽고 쓰기를 재생하지 않는다", async () => {
    const env = harness();
    env.post(ok(null, 503));
    await expect(env.submit()).rejects.toBeInstanceOf(CompanyMergeUnconfirmed);
    expect(await loadCompanyMerge(reviewer, signal(), current, env.reference, env.repository))
      .toMatchObject({ status: "case", value: { status: "REJECTED", revision: 6 } });
    expect(env.fetcher.mock.calls.map(([, options]) => options?.method)).toEqual(["GET", "POST", "GET"]);
  });

  it("재조회 구간의 소속 상실을 완료로 노출하지 않는다", async () => {
    const env = harness();
    vi.mocked(env.repository.getCurrentCompanyPermissions).mockResolvedValueOnce(actor).mockResolvedValueOnce(actor)
      .mockResolvedValueOnce(actor).mockResolvedValueOnce({ ...actor, membershipId: 9102 });
    await expect(env.submit()).rejects.toMatchObject({ status: 409 });
    expect(env.fetcher.mock.calls.map(([, options]) => options?.method)).toEqual(["GET", "POST", "GET"]);
  });
});

describe("거절 사유와 이의제기의 읽기 경계", () => {
  it("원본의 사건 거절 사유를 읽고, 담당 검토자나 타사에 전달하지 않는다", () => {
    const data = refused();
    expect(mapCompanyMergeCase(data, 7002)).toMatchObject({ rejectionReason: reason, rejectedAt, appealDueAt, actions: { canAppeal: true } });
    expect(mapCompanyMergeCase(data, 7001)).toMatchObject({ rejectionReason: null, actions: { canAppeal: null } });
    expect(() => mapCompanyMergeCase(data, 7003)).toThrow();
    expect(canSubmitCompanyMerge(mapCompanyMergeCase(data, 7002), 7002, ["COMPANY_MERGE_REQUEST"], "request")).toBe(false);
  });

  it.each([null, undefined, " "])("구형 사건의 결측 %j은 비어 있는 사유로 유지한다", rejectionReason => {
    const value = mapCompanyMergeCase(refused({ rejectionReason }), 7002);
    expect(value.rejectionReason).toBeNull();
  });

  it("제안 거절은 제안 응답에서 읽고, 운영 재검토가 열린 사건은 지난 사유를 노출하지 않는다", () => {
    const data = refused({
      rejectionOrigin: "SOURCE_PROPOSAL_DECLINED",
      proposal: { message: "가상 제안", proposedAt: rejectedAt, responseDueAt: appealDueAt },
      proposalResponse: { decision: "DECLINE", reason: "합성 제안 거절", respondedAt: rejectedAt },
    });
    expect(mapCompanyMergeCase(data, 7002)).toMatchObject({ rejectionReason: null, proposalResponse: { reason: "합성 제안 거절" } });
    expect(mapCompanyMergeCase(refused({ status: "REVIEW_PENDING" }), 7002).rejectionReason).toBeNull();
    expect(() => mapCompanyMergeCase(refused({ appealDueAt: "잘못된 기한" }), 7002)).toThrow();
  });

  it.each(["", "　", "가".repeat(501), "첫 줄\n두 번째 줄"])("검토 거절 입력이 서버 경계를 벗어나면 거부한다 (%j)", value => {
    expect(() => normalizeCompanyMergeAction({ kind: "reject", reason: value })).toThrow();
  });

  it("사유의 500자 경계를 그대로 전송할 수 있다", () => {
    const max = "가".repeat(500);
    expect(normalizeCompanyMergeAction({ kind: "reject", reason: max })).toEqual({ kind: "reject", reason: max });
  });
});

describe("통합 거절 합성 저장소", () => {
  it("팀원 전원 제외, 전체 거절, 계정별 읽기와 저장된 검토 초안을 구분한다", async () => {
    const storage = memoryStorage();
    const runtime = mockRuntime(storage, { company: "merge-review" });
    const repo = createMockCompanyRepository(runtime);
    const actors = [access, reviewer];
    const memberships = await Promise.all(actors.map(item => repo.getCompanyTeamContext(item)));
    const started = await repo.getCompanyMergeCase(reviewer, 7001, 9402);
    const all = started.review!.members.map(member => member.membershipId);
    const reviewed = await repo.submitCompanyMerge(reviewer, 7001, 9402, 1, {
      kind: "members", decision: "REJECT", draft: null, selection: { kind: "selected", membershipIds: all },
    });
    expect(reviewed.status).toBe("REVIEW_PENDING");
    const second = createMockCompanyRepository(mockRuntime(storage, { company: "merge-review" }));
    const results = await Promise.allSettled([repo, second].map(item => item.submitCompanyMerge(reviewer, 7001, 9402, 2, reject)));
    expect(results.map(result => result.status)).toEqual(["fulfilled", "rejected"]);
    expect(await second.getCompanyMergeCase(reviewer, 7001, 9402)).toMatchObject({
      status: "REJECTED", rejectionReason: null, rejectedAt, appealDueAt, finalizedMemberCount: null, revision: 3,
    });
    const saved: CompanyMergeCase = JSON.parse(storage.getItem(runtime.store.key("2", "company-merge"))!);
    expect(saved.review).toMatchObject({ members: reviewed.review!.members, settings: reviewed.review!.settings });
    expect(await Promise.all(actors.map(item => second.getCompanyTeamContext(item)))).toEqual(memberships);
    expect(await second.getCompanyMergeCase(access, 7002, 9401))
      .toMatchObject({ status: "REVIEW_PENDING", rejectionReason: null, revision: 1 });
    await expect(second.getCompanyMergeCase(access, 7002, 9402)).rejects.toMatchObject({ status: 404 });
  });

  it("원본의 제안 거절을 저장하고 이의제기 기한 직전·정확한 경계를 구분한다", async () => {
    let now = testNow;
    const repo = createMockCompanyRepository(mockRuntime(undefined, { company: "merge-proposal" }, () => now));
    await repo.submitCompanyMerge(access, 7002, 9401, 1, { kind: "decline", reason });
    now = Date.parse(appealDueAt) - 1;
    expect(await repo.getCompanyMergeCase(access, 7002, 9401)).toMatchObject({
      rejectionOrigin: "SOURCE_PROPOSAL_DECLINED", rejectionReason: null, appealDueAt, actions: { canAppeal: true },
    });
    now += 1;
    expect(await repo.getCompanyMergeCase(access, 7002, 9401)).toMatchObject({ status: "REJECTED", actions: { canAppeal: false } });
    await expect(repo.submitCompanyMerge(access, 7002, 9401, 2, { kind: "request", message: null })).rejects.toMatchObject({ status: 409 });
  });
});
