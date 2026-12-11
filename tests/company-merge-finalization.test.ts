import { describe, expect, it, vi } from "vitest";

import { canSubmitCompanyMerge, type CompanyMergeAction, type CompanyMergeCase } from "@/data/company/contracts";
import { createHttpCompanyRepository } from "@/data/company/http-repository";
import { createMockCompanyRepository } from "@/data/company/mock-repository";
import { memoryStorage } from "@/data/mock/store";
import { ApiError } from "@/data/shared/errors";
import { createHttpClient } from "@/data/shared/http";
import { CompanyMergeUnconfirmed, companyMergeReference, loadCompanyMerge, readCompanyMergeFinalization, submitCurrentCompanyMerge } from "@/features/company/company-merge";
import { access, mockRuntime, ok } from "./helpers";

const companyId = 7001;
const caseId = 9402;
const path = `http://test/api/v1/companies/${companyId}/merge-cases/${caseId}`;
const reviewer = { ...access, getAccountKey: () => "2" };
const permissions = ["COMPANY_MERGE_REVIEW", "COMPANY_INFORMATION_VIEW"];
const actor = { companyId, membershipId: 9101, permissionCodes: permissions };
const signal = () => new AbortController().signal;
const current = () => true;
const finalize = { kind: "finalize" } as const;
const at = "2030-06-01T01:00:00Z";
const cleanupAt = "2030-06-02T01:00:00Z";
const approvedMember = {
  sourceMembershipId: 9702, displayName: "가상 검토 팀원", sourcePositionId: 12, sourcePositionName: "사원",
  sourcePositionType: "CUSTOM", decision: "APPROVED", targetRepresentative: false, targetPositionName: "사원",
  permissionPreset: "VIEWER", extraPermissions: [],
};
const actions = { canReview: true, canFinalize: true, representativeApprovalState: "NOT_REQUIRED" };

function wireCase(overrides: Record<string, unknown> = {}) {
  return {
    caseId, sourceCompanyId: 7002, sourceCompanyName: "가상 원본", verifiedCompanyId: companyId, verifiedCompanyName: "가상 인증",
    status: "REVIEW_PENDING", type: "CROSS_COMPANY", revision: 5, reviewRequested: true, reviewOpening: { origin: "SOURCE_REQUEST", openedAt: at },
    manualSettingsDecision: "SKIP", members: [approvedMember], actions,
    ...overrides,
  };
}

function wireCompletion(overrides: Record<string, unknown> = {}) {
  return wireCase({
    status: "FINALIZED", revision: 6, finalizedAt: at, finalizedMemberCount: 1,
    cleanupStartedAt: null, cleanupCompletedAt: null, actions: {}, ...overrides,
  });
}

function lookup(data: unknown) {
  return createHttpCompanyRepository(createHttpClient("http://test", async () => ok(data)))
    .getCompanyMergeCase(reviewer, companyId, caseId);
}

describe("회사 통합 최종화 HTTP 계약", () => {
  it("최신 revision만 제출하며 401로 요청이 재전송되지 않는다", async () => {
    const fetcher = vi.fn<typeof fetch>(async () => ok(null, 401));
    const refresh = vi.fn(reviewer.refresh);
    const repository = createHttpCompanyRepository(createHttpClient("http://test", fetcher));
    await expect(repository.submitCompanyMerge({ ...reviewer, refresh }, companyId, caseId, 5, finalize)).rejects.toMatchObject({ status: 401 });
    expect(fetcher).toHaveBeenCalledExactlyOnceWith(`${path}/finalization`, expect.objectContaining({
      method: "POST", body: '{"expectedRevision":5}', cache: "no-store",
    }));
    expect(refresh).not.toHaveBeenCalled();
  });

  it("0명을 보존하며 검토 행과 사건의 정리 시각을 확정 결과로 복사하지 않는다", async () => {
    const result = await lookup(wireCompletion({ finalizedMemberCount: 0, cleanupStartedAt: cleanupAt, cleanupCompletedAt: cleanupAt }));
    expect(result).toMatchObject({ status: "FINALIZED", finalizedAt: at, finalizedMemberCount: 0 });
    expect(result).not.toHaveProperty("review");
    expect(result).not.toHaveProperty("cleanupCompletedAt");
    expect((await lookup(wireCompletion({ finalizedMemberCount: undefined }))).finalizedMemberCount).toBeNull();
  });

  it.each([-1, 1.5, "1", Number.MAX_SAFE_INTEGER + 1])("손상된 실제 반영 인원 %s을 거부한다", async count => {
    await expect(lookup(wireCompletion({ finalizedMemberCount: count }))).rejects.toMatchObject({ code: "MERGE_RESPONSE_INVALID" });
  });

  it.each([
    { actions: { ...actions, canFinalize: false } },
    { actions: { ...actions, canFinalize: null } },
    { actions: { ...actions, canFinalize: undefined } },
    { actions: { ...actions, canReview: false } },
    { actions: { ...actions, representativeApprovalState: "REQUIRED" } },
    { members: [{ ...approvedMember, decision: "PENDING" }] },
    { manualSettingsDecision: "PENDING" },
    { reviewOpening: null },
    { status: "REJECTED" },
  ])("미결 조건이나 capability가 있는 사건은 확정하지 않는다 (%j)", async override => {
    expect(canSubmitCompanyMerge(await lookup(wireCase(override)), companyId, permissions, "finalize")).toBe(false);
  });

  it("적격 정확한 사건은 확정할 수 있고 다른 회사나 leaf를 잃은 사용자는 확정하지 않는다", async () => {
    const value = await lookup(wireCase());
    expect(canSubmitCompanyMerge(value, companyId, permissions, "finalize")).toBe(true);
    expect(canSubmitCompanyMerge(value, companyId, [], "finalize")).toBe(false);
    expect(canSubmitCompanyMerge(value, 7002, permissions, "finalize")).toBe(false);
  });
});

function stepRepository() {
  const repository = createMockCompanyRepository(mockRuntime(undefined, { company: "merge-review" }));
  repository.getCompanyTeamContext = vi.fn().mockResolvedValue({ companyId });
  repository.getCurrentCompanyPermissions = vi.fn().mockResolvedValue(actor);
  return repository;
}

async function setupFinalization() {
  const pending = await lookup(wireCase());
  const completed = await lookup(wireCompletion());
  const repository = stepRepository();
  repository.getCompanyMergeCase = vi.fn().mockResolvedValueOnce(pending).mockResolvedValue(completed);
  repository.submitCompanyMerge = vi.fn().mockResolvedValue(completed);
  const reference = companyMergeReference({ status: "case", actor, value: pending });
  return { repository, reference, pending, completed, submit: () => submitCurrentCompanyMerge(reviewer, signal(), current, reference, finalize, repository) };
}

describe("최종화의 경쟁과 성공 확인", () => {
  it("같은 사건을 먼저 읽고 POST 한 번 뒤 정확한 결과와 새 세션 문맥을 확인한다", async () => {
    const { repository, submit, completed } = await setupFinalization();
    await expect(submit()).resolves.toEqual({ status: "case", actor, value: completed });
    expect(repository.getCompanyMergeCase).toHaveBeenCalledTimes(2);
    expect(repository.submitCompanyMerge).toHaveBeenCalledExactlyOnceWith(expect.any(Object), companyId, caseId, 5, finalize, expect.any(AbortSignal));
    expect(repository.getCompanyTeamContext).toHaveBeenCalledTimes(3);
  });

  it.each(["revision", "case", "source", "membership", "leaf", "capability"] as const)("제출 직전에 %s가 바뀌면 확정 POST가 없다", async change => {
    const { repository, pending, submit } = await setupFinalization();
    let value: CompanyMergeCase = pending;
    if (change === "revision") value = { ...pending, revision: 6 };
    if (change === "case") value = { ...pending, caseId: 9999 };
    if (change === "source") value = { ...pending, source: { ...pending.source, id: 9999 } };
    if (change === "membership") repository.getCurrentCompanyPermissions = vi.fn().mockResolvedValue({ ...actor, membershipId: 9011 });
    if (change === "leaf") repository.getCurrentCompanyPermissions = vi.fn().mockResolvedValue({ ...actor, permissionCodes: [] });
    if (change === "capability") value = { ...pending, review: { ...pending.review!, capabilities: { ...pending.review!.capabilities, canFinalize: false } } };
    repository.getCompanyMergeCase = vi.fn().mockResolvedValue(value);
    await expect(submit()).rejects.toBeInstanceOf(ApiError);
    expect(repository.submitCompanyMerge).not.toHaveBeenCalled();
  });

  it.each(["CM006", "COMPANY_MERGE_REVISION_CONFLICT", "COMPANY_MERGE_REPRESENTATIVE_APPROVAL_REQUIRED"])("서버 충돌 %s를 보존하고 재제출하지 않는다", async code => {
    const { repository, pending, reference, submit } = await setupFinalization();
    repository.getCompanyMergeCase = vi.fn().mockResolvedValue(pending);
    repository.submitCompanyMerge = vi.fn().mockRejectedValue(new ApiError(409, code, "합성 충돌"));
    await expect(submit()).rejects.toMatchObject({ status: 409, code });
    expect((await loadCompanyMerge(reviewer, signal(), current, reference, repository)).status).toBe("case");
    expect(repository.submitCompanyMerge).toHaveBeenCalledTimes(1);
  });

  it.each(["post-lost", "read-lost", "wrong-count", "missing-count", "old-revision"] as const)("확정 응답의 %s 뒤에는 정확한 읽기로 복구하고 POST를 반복하지 않는다", async failure => {
    const { repository, pending, completed, reference, submit } = await setupFinalization();
    const read = vi.fn().mockResolvedValueOnce(pending);
    if (failure === "post-lost") repository.submitCompanyMerge = vi.fn().mockRejectedValue(new ApiError(503, null, "합성 응답 유실"));
    if (failure === "read-lost") read.mockRejectedValueOnce(new ApiError(503, null, "합성 읽기 실패"));
    if (failure === "wrong-count") read.mockResolvedValueOnce({ ...completed, finalizedMemberCount: 2 });
    if (failure === "missing-count") read.mockResolvedValueOnce({ ...completed, finalizedMemberCount: null });
    if (failure === "old-revision") read.mockResolvedValueOnce({ ...completed, revision: pending.revision });
    repository.getCompanyMergeCase = read.mockResolvedValue(completed);
    await expect(submit()).rejects.toBeInstanceOf(CompanyMergeUnconfirmed);
    await expect(readCompanyMergeFinalization(reviewer, signal(), current, reference, repository)).resolves.toMatchObject({ value: completed });
    expect(repository.submitCompanyMerge).toHaveBeenCalledTimes(1);
  });

  it("상세에서 확인한 결과는 일시적 세션 오류와 분리하며 세션 재확인은 조회로 수행한다", async () => {
    const { repository, completed, reference, submit } = await setupFinalization();
    repository.getCompanyTeamContext = vi.fn().mockResolvedValueOnce({ companyId }).mockResolvedValueOnce({ companyId })
      .mockRejectedValueOnce(new ApiError(503, null, "합성 세션 갱신 실패")).mockResolvedValue({ companyId });
    await expect(submit()).resolves.toMatchObject({ value: completed, sessionWarning: true });
    const refreshed = await readCompanyMergeFinalization(reviewer, signal(), current, reference, repository);
    expect(refreshed.value).toEqual(completed);
    expect(refreshed.sessionWarning).toBeUndefined();
    expect(repository.submitCompanyMerge).toHaveBeenCalledTimes(1);
  });

  it.each(["account", "epoch", "company", "leaf", "session-ended"] as const)("확정 직후 %s가 달라지면 완료 응답을 숨긴다", async change => {
    const { repository, pending, completed, reference } = await setupFinalization();
    let account = "2";
    let active = true;
    repository.getCompanyMergeCase = vi.fn().mockResolvedValueOnce(pending).mockImplementation(async () => {
      if (change === "account") account = "1";
      if (change === "epoch") active = false;
      if (change === "leaf") repository.getCurrentCompanyPermissions = vi.fn().mockResolvedValue({ ...actor, permissionCodes: [] });
      return completed;
    });
    repository.getCompanyTeamContext = vi.fn().mockResolvedValueOnce({ companyId }).mockResolvedValueOnce({ companyId })
      .mockImplementation(async () => {
        if (change === "session-ended") throw new ApiError(401, "SESSION_INVALID", "합성 세션 만료");
        return { companyId: change === "company" ? 9999 : companyId };
      });
    await expect(submitCurrentCompanyMerge({ ...reviewer, getAccountKey: () => account }, signal(), () => active, reference, finalize, repository))
      .rejects.toMatchObject(change === "account" || change === "epoch" ? { name: "AbortError" }
        : { status: change === "leaf" ? 403 : change === "company" ? 409 : 401 });
  });
});

describe("합성 통합의 전체·부분·0명 반영", () => {
  it.each([
    ["merge-review", "TRANSFER", true, true, 3],
    ["merge-review", "SKIP", false, true, 2],
    ["merge-review", "TRANSFER", false, false, 0],
    ["merge-in-place", null, false, true, 2],
  ] as const)("%s 자료 %s, 대표자 승인 %s, 그룹 승인 %s에서 %i명의 반영 결과를 저장한다", async (scenario, settings, representative, keepGroup, count) => {
    const inPlace = scenario === "merge-in-place";
    const activeAccess = inPlace ? access : reviewer;
    const store = memoryStorage();
    const createRepository = () => createMockCompanyRepository(mockRuntime(store, { company: scenario }));
    const repository = createRepository();
    const snapshot = await loadCompanyMerge(activeAccess, signal(), current, undefined, repository);
    if (snapshot.status !== "case") throw new Error("합성 사건 없음");
    let saved = snapshot;
    const submit = async (action: CompanyMergeAction) => submitCurrentCompanyMerge(activeAccess, signal(), current, companyMergeReference(saved), action, repository);
    await expect(submit(finalize)).rejects.toMatchObject({ status: 403 });
    const draft = { representative: true, targetPositionId: null, targetPositionName: null, permissionPreset: "ADMIN", extraPermissionCodes: [] } as const;
    saved = await submit({ kind: "members", selection: { kind: "single", membershipId: 9701 },
      ...(representative ? { decision: "APPROVE", draft: { ...draft, extraPermissionCodes: [] } } : { decision: "REJECT", draft: null }) });
    saved = await submit({ kind: "members", selection: { kind: "position", sourcePositionId: 12 }, decision: keepGroup ? "APPROVE" : "REJECT", draft: null });
    if (settings) saved = await submit({ kind: "settings", decision: settings });
    if (representative) {
      await expect(submit(finalize)).rejects.toMatchObject({ status: 403 });
      saved = await submit({ kind: "representative-approval" });
    }
    expect(saved.value).toMatchObject({ status: "REVIEW_PENDING", finalizedMemberCount: null });
    const receipt = await submit(finalize);
    expect(receipt.value).toMatchObject({ status: "FINALIZED", finalizedMemberCount: count, revision: saved.value.revision + 1 });
    const reopened = createRepository();
    expect(await reopened.getCurrentCompanyMergeCase(activeAccess, companyId)).toBeNull();
    expect(await reopened.getCompanyMergeCase(activeAccess, companyId, saved.value.caseId)).toEqual(receipt.value);
    expect(await reopened.submitCompanyMerge(activeAccess, companyId, saved.value.caseId, saved.value.revision, finalize)).toEqual(receipt.value);
    if (!inPlace) expect(await reopened.getCurrentCompanyMergeCase(access, 7002)).toMatchObject({ status: "REVIEW_PENDING", revision: 1 });
  });
});
