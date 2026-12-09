import { describe, expect, it, vi } from "vitest";

import { createHttpCompanyRepository } from "@/data/company/http-repository";
import { createMockCompanyRepository } from "@/data/company/mock-repository";
import { canSubmitCompanyMerge, companyMergeRepresentativeCandidates, normalizeCompanyMergeAction, planCompanyMergeMemberDecision } from "@/data/company/contracts";
import type { CompanyMergeCase, CompanyMergeMemberAction, CompanyMergeMemberDraft, CompanyMergeReviewAction } from "@/data/company/contracts";
import { memoryStorage } from "@/data/mock/store";
import { ApiError } from "@/data/shared/errors";
import { createHttpClient } from "@/data/shared/http";
import type { AuthAccess } from "@/data/shared/http";
import { CompanyMergeUnconfirmed, companyMergeReference, loadCompanyMerge, submitCurrentCompanyMerge } from "@/features/company/company-merge";
import { access, mockRuntime, ok } from "./helpers";

const companyId = 7001;
const sourceId = 7002;
const caseId = 9402;
const base = `http://test/api/v1/companies/${companyId}/merge-cases/${caseId}`;
const signal = () => new AbortController().signal;
const active = () => true;
const reviewer = { ...access, getAccountKey: () => "2" };
const at = "2030-06-01T01:00:00Z";
const settingsSummary = { userConfirmedIndustryCount: 2, manualCapabilityCount: 0, manualCertificationCount: 1, hasBidNoticePreference: false };
const rawMember = {
  sourceMembershipId: 9702, sourceAccountId: 90123, displayName: "가상 검토 팀원", sourcePositionId: 12, sourcePositionName: "사원",
  sourcePositionType: "CUSTOM", decision: "PENDING", targetRepresentative: false, targetPositionId: null, targetPositionName: "사원",
  permissionPreset: "VIEWER", sourcePermissions: ["COMPANY_INFORMATION_VIEW"], extraPermissions: [],
};
function rawCase(overrides: Record<string, unknown> = {}) {
  return {
    caseId, sourceCompanyId: sourceId, sourceCompanyName: "가상 원본", verifiedCompanyId: companyId, verifiedCompanyName: "가상 인증",
    type: "CROSS_COMPANY", revision: 5, status: "REVIEW_PENDING", reviewRequested: true, reviewOpening: { origin: "SOURCE_REQUEST", openedAt: at },
    members: [rawMember], manualSettings: settingsSummary, manualSettingsDecision: "PENDING",
    actions: { canReview: true, canEditPosition: true, canManagePermissions: true, canAssignRepresentative: true, canDecideManualSettings: true,
      canApproveRepresentatives: false, representativeApprovalState: "NOT_REQUIRED" },
    ...overrides,
  };
}
const readHttp = (data: unknown, company = companyId) => createHttpCompanyRepository(createHttpClient("http://test", async () => ok(data)))
  .getCompanyMergeCase(reviewer, company, caseId);
const representativeDraft: CompanyMergeMemberDraft = {
  representative: true, targetPositionId: null, targetPositionName: null, permissionPreset: "ADMIN", extraPermissionCodes: [],
};
const single = (membershipId: number, draft: CompanyMergeMemberDraft | null = null): CompanyMergeMemberAction =>
  ({ kind: "members", selection: { kind: "single", membershipId }, decision: "APPROVE", draft });
const group: CompanyMergeMemberAction = {
  kind: "members", selection: { kind: "position", sourcePositionId: 12 }, decision: "APPROVE", draft: null,
};
const selected: CompanyMergeMemberAction = {
  kind: "members", selection: { kind: "selected", membershipIds: [9702, 9703] }, decision: "REJECT", draft: null,
};
const settings = { kind: "settings", decision: "TRANSFER" } as const;
const approval = { kind: "representative-approval" } as const;
const localRepository = (store = memoryStorage(), scenario = "merge-review") => createMockCompanyRepository(mockRuntime(store, { company: scenario }));

async function snapshot(repository = localRepository(), actor: AuthAccess = reviewer) {
  const view = await loadCompanyMerge(actor, signal(), active, undefined, repository);
  if (view.status !== "case") throw new Error("합성 통합 사건을 찾지 못했습니다.");
  return view;
}

describe("회사 통합 검토의 HTTP 읽기와 제출", () => {
  it("팀원과 회사 정보의 최소 계약만 복사하고 0과 false를 보존한다", async () => {
    const value = await readHttp(rawCase());
    expect(value.review?.settings).toEqual(settingsSummary);
    expect(value.review?.members[0]).toEqual({
      membershipId: 9702, displayName: "가상 검토 팀원", sourcePositionId: 12, sourcePositionName: "사원", sourcePositionType: "CUSTOM",
      decision: "PENDING", draft: { representative: false, targetPositionId: null, targetPositionName: "사원", permissionPreset: "VIEWER", extraPermissionCodes: [] },
    });
    expect(value.review?.members[0]).not.toHaveProperty("sourceAccountId");
    expect(value.review?.members[0]).not.toHaveProperty("sourcePermissions");
  });

  it.each([
    ["미개시", companyId, rawCase({ reviewOpening: null })],
    ["원본 회사", sourceId, rawCase()],
    ["같은 회사의 일반 source 조회", companyId, rawCase({ type: "IN_PLACE_MEMBER_REVIEW", sourceCompanyId: companyId, actions: { canReview: null } })],
    ["종료", companyId, rawCase({ status: "REJECTED" })],
  ] as const)("%s에는 상세 검토 자료가 반환되지 않는다", async (_, company, data) => {
    expect(await readHttp(data, company)).not.toHaveProperty("review");
  });

  it.each([
    rawCase({ members: [rawMember, rawMember] }),
    rawCase({ members: [{ ...rawMember, sourceMembershipId: -1 }] }),
    rawCase({ members: [{ ...rawMember, decision: "APPROVED", targetPositionId: 5 }] }),
    rawCase({ members: [{ ...rawMember, extraPermissions: ["INVALID CODE"] }] }),
    rawCase({ manualSettings: { ...settingsSummary, manualCapabilityCount: -1 } }),
    rawCase({ manualSettings: { ...settingsSummary, hasBidNoticePreference: "false" } }),
    rawCase({ manualSettingsDecision: "NOT_APPLICABLE" }),
  ])("검토 자료가 손상되면 읽기를 거부한다", async data => {
    await expect(readHttp(data)).rejects.toMatchObject({ code: "MERGE_RESPONSE_INVALID" });
  });

  it("미제공 요약과 같은 회사 검토의 해당 없음을 구분한다", async () => {
    const noSummary = await readHttp(rawCase({ manualSettings: null }));
    expect(noSummary.review).toMatchObject({ settings: null, settingsDecision: "PENDING" });
    expect(canSubmitCompanyMerge(noSummary, companyId, ["COMPANY_MERGE_REVIEW", "COMPANY_INFORMATION_EDIT"], "settings")).toBe(false);
    const sameCompany = await readHttp(rawCase({ type: "IN_PLACE_MEMBER_REVIEW", sourceCompanyId: companyId, manualSettingsDecision: "NOT_APPLICABLE" }));
    expect(sameCompany.review).toMatchObject({ settings: null, settingsDecision: "NOT_APPLICABLE", capabilities: { canDecideManualSettings: false } });
  });

  const commands: Array<[CompanyMergeReviewAction, string, Record<string, unknown>]> = [
    [single(9702), "members/9702/decision", { decision: "APPROVE", draft: null }],
    [selected, "members/decision", { decision: "REJECT", sourceMembershipIds: [9702, 9703], draft: null }],
    [group, "members/decision", { decision: "APPROVE", sourcePositionId: 12, draft: null }],
    [single(9701, representativeDraft), "members/9701/decision", { decision: "APPROVE", draft: representativeDraft }],
    [settings, "manual-settings/decision", { decision: "TRANSFER" }],
    [approval, "representative-approval", {}],
  ];
  it.each(commands)("대상과 revision을 정확히 전송하고 401 재전송을 막는다", async (action, path, body) => {
    const fetcher = vi.fn<typeof fetch>(async () => ok(null, 401));
    const repo = createHttpCompanyRepository(createHttpClient("http://test", fetcher));
    const refresh = vi.fn(reviewer.refresh);
    await expect(repo.submitCompanyMerge({ ...reviewer, refresh }, companyId, caseId, 5, action)).rejects.toMatchObject({ status: 401 });
    expect(fetcher).toHaveBeenCalledExactlyOnceWith(`${base}/${path}`, expect.objectContaining({
      method: "POST", cache: "no-store",
    }));
    expect(JSON.parse(String(fetcher.mock.calls[0][1]?.body))).toEqual({ expectedRevision: 5, ...body });
    expect(refresh).not.toHaveBeenCalled();
  });

  it.each([
    { ...selected, selection: { kind: "selected", membershipIds: [9702, 9702] } },
    { ...selected, selection: { kind: "selected", membershipIds: Array.from({ length: 201 }, (_, i) => i + 1) } },
    single(9702, { ...representativeDraft, targetPositionId: 2 }),
    single(9702, { ...representativeDraft, extraPermissionCodes: ["COMPANY_INFORMATION_EDIT"] }),
    { ...selected, draft: representativeDraft },
  ])("잘못된 선택이나 배타 조건은 전송 전에 거부한다", action => {
    expect(() => normalizeCompanyMergeAction(action as CompanyMergeReviewAction)).toThrow(ApiError);
  });
});

describe("회사 통합 검토의 합성 처리와 수명", () => {
  const finishMembers = async (repository: ReturnType<typeof localRepository>) => {
    let view = await snapshot(repository);
    view = await submitCurrentCompanyMerge(reviewer, signal(), active, companyMergeReference(view), group, repository);
    return submitCurrentCompanyMerge(reviewer, signal(), active, companyMergeReference(view), single(9701, representativeDraft), repository);
  };

  it("묶음 승인과 대표자 결정을 저장하고 자료 선택을 바꾸면 기존 대표자 승인이 다시 필요하다", async () => {
    const store = memoryStorage();
    const repository = localRepository(store);
    const initial = await snapshot(repository);
    expect(canSubmitCompanyMerge(initial.value, companyId, initial.actor.permissionCodes, "settings")).toBe(false);
    const members = await finishMembers(repository);
    expect(members.value.review?.members.map(row => row.decision)).toEqual(["APPROVED", "APPROVED", "APPROVED"]);
    expect(members.value.review?.representativeApproval).toEqual("REQUIRED");
    const decision = await submitCurrentCompanyMerge(reviewer, signal(), active, companyMergeReference(members), settings, repository);
    const approved = await submitCurrentCompanyMerge(reviewer, signal(), active, companyMergeReference(decision), approval, repository);
    expect(approved.value.review?.representativeApproval).toEqual("APPROVED");
    const skipped = await submitCurrentCompanyMerge(reviewer, signal(), active, companyMergeReference(approved), { kind: "settings", decision: "SKIP" }, repository);
    expect(skipped.value.revision).toBe(approved.value.revision + 1);
    expect((await snapshot(localRepository(store))).value.review).toMatchObject({ settingsDecision: "SKIP", representativeApproval: "REQUIRED" });
    expect((await snapshot(repository, access)).value).not.toHaveProperty("review");
  });

  it("대표자 기본안 없이 묶음 승인하거나 유효하지 않은 팀원을 포함하면 전체 묶음이 보존된다", async () => {
    const repo = localRepository();
    const before = await snapshot(repo);
    await expect(repo.submitCompanyMerge(reviewer, companyId, caseId, before.value.revision,
      { ...group, selection: { kind: "selected", membershipIds: [9701, 9702] } })).rejects.toMatchObject({ status: 400 });
    await expect(repo.submitCompanyMerge(reviewer, companyId, caseId, before.value.revision,
      { ...selected, selection: { kind: "selected", membershipIds: [9702, 9999] } })).rejects.toMatchObject({ status: 400 });
    expect((await snapshot(repo)).value).toEqual(before.value);
  });

  it("같은 회사의 원래 대표자를 유지할 때 별도 승인 후보를 만들지 않는다", async () => {
    const repo = localRepository(memoryStorage(), "merge-in-place");
    const before = await snapshot(repo, access);
    const after = await submitCurrentCompanyMerge(access, signal(), active, companyMergeReference(before), single(9701, representativeDraft), repo);
    expect(after.value.review).toMatchObject({ settings: null, settingsDecision: "NOT_APPLICABLE", representativeApproval: "NOT_REQUIRED" });
    expect(companyMergeRepresentativeCandidates(after.value.review!.members, after.value.type)).toEqual([]);
  });

  it("현재 권한을 벗어난 grant·직급 편집 및 다른 회사의 직급 ID를 거부한다", async () => {
    const repo = localRepository();
    const before = await snapshot(repo);
    const catalog = await repo.getCompanyPermissionCatalog(reviewer);
    const positions = await repo.getCompanyTeamPositions(reviewer, companyId);
    const viewPermissions = catalog.presets.find(item => item.role === "VIEWER")!.permissionCodes;
    const defaultDraft = before.value.review!.members[1].draft!;
    const evaluate = (draft: CompanyMergeMemberDraft, permissions = viewPermissions) => planCompanyMergeMemberDecision(before.value.review!, single(9702, draft), permissions, { catalog, positions });
    expect(evaluate(defaultDraft)[0]).toMatchObject({ decision: "APPROVED" });
    expect(() => evaluate({ ...defaultDraft, targetPositionName: "다른 직급" })).toThrow(/부여할 수 없어요/);
    expect(() => evaluate({ ...defaultDraft, permissionPreset: "ADMIN" })).toThrow(/부여할 수 없어요/);
    expect(() => evaluate({ ...defaultDraft, targetPositionName: null, targetPositionId: 9999 }, before.actor.permissionCodes)).toThrow(/직급과 권한/);
  });

  it.each(["current gone", "revision", "leaf", "capability"] as const)("%s의 제출 직전 변화는 쓰기를 막는다", async kind => {
    const repo = localRepository();
    const before = await snapshot(repo);
    repo.submitCompanyMerge = vi.fn();
    const newer: CompanyMergeCase = { ...before.value, review: { ...before.value.review!, capabilities: { ...before.value.review!.capabilities } } };
    if (kind === "revision") newer.revision += 1;
    if (kind === "leaf") repo.getCurrentCompanyPermissions = async () => ({ ...before.actor, permissionCodes: [] });
    if (kind === "capability") newer.review!.capabilities.canReview = false;
    repo.getCurrentCompanyMergeCase = async () => kind === "current gone" ? null : newer;
    await expect(submitCurrentCompanyMerge(reviewer, signal(), active, companyMergeReference(before), selected, repo)).rejects.toBeInstanceOf(ApiError);
    expect(repo.submitCompanyMerge).not.toHaveBeenCalled();
  });

  it.each(["unknown response", "later revision", "lost permission"] as const)("%s의 명령 결과를 성공으로 표시하지 않는다", async kind => {
    const repo = localRepository();
    const before = await snapshot(repo);
    const send = repo.submitCompanyMerge;
    repo.submitCompanyMerge = vi.fn(async (...args: Parameters<typeof send>) => {
      const value = await send(...args);
      if (kind === "unknown response") throw new ApiError(503, "TEST", "합성 오류");
      if (kind === "later revision") return { ...value, revision: value.revision + 1 };
      repo.getCurrentCompanyPermissions = async () => ({ ...before.actor, permissionCodes: [] });
      return value;
    });
    await expect(submitCurrentCompanyMerge(reviewer, signal(), active, companyMergeReference(before), selected, repo)).rejects.toBeInstanceOf(CompanyMergeUnconfirmed);
    expect(repo.submitCompanyMerge).toHaveBeenCalledTimes(1);
  });
});
