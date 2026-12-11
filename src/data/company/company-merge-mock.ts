import { mockAccount, type MockRuntime } from "../mock/runtime";
import { isRecord } from "../mock/validation";
import { ApiError } from "../shared/errors";
import type { AuthAccess } from "../shared/http";
import { mapCompanyMergeCase } from "./company-merge-api";
import type { CompanyMergeAction, CompanyMergeCase, CompanyMergeMember, CompanyMergeRepository, CompanyMergeReview, CompanyMergeReviewAction } from "./company-merge-contracts";
import { canSubmitCompanyMerge, isCompanyMergeReviewAction, normalizeCompanyMergeAction, requireMergeIds } from "./company-merge-input";
import { companyMergeRepresentativeCandidates, defaultCompanyMergeDraft, planCompanyMergeMemberDecision } from "./company-merge-review";
import type { CompanyTeamRepository } from "./team-contracts";
import type { CompanyTeamManagementRepository } from "./team-management-contracts";
import { teamCatalogFixture } from "./team-mock";
import { serializeTeamMockCommand } from "./team-mock-command";

const domain = "company-merge";
const week = 7 * 24 * 60 * 60 * 1000;
const appealWindow = 3 * 24 * 60 * 60 * 1000;
const currentStatuses = new Set(["REVIEW_PENDING", "REJECTED", "APPEAL_SUBMITTED"]);
const noActions = { canRequest: null, canPropose: null, canRespondToProposal: null, canReject: null, canAppeal: null };
const timestamp = (millis: number) => new Date(millis).toISOString();

export function mockMergeCompanyId(scenario: string, account: string): number | null {
  if (scenario === "merge-in-place") return account === "1" ? 7001 : null;
  if (scenario === "merge" || scenario === "merge-proposal" || scenario === "merge-review") return account === "1" ? 7002 : account === "2" ? 7001 : null;
  return null;
}

function fixture(scenario: string, account: string, now: number): CompanyMergeCase | null {
  if (mockMergeCompanyId(scenario, account) === null) return null;
  const verified = { id: 7001, name: "가상 메이트 건설" };
  const inPlace = scenario === "merge-in-place";
  const open = inPlace || scenario === "merge-review";
  const source = inPlace ? verified : { id: 7002, name: "가상 메이트 정보통신" };
  return {
    caseId: account === "1" ? 9401 : 9402, type: inPlace ? "IN_PLACE_MEMBER_REVIEW" : "CROSS_COMPANY", status: "REVIEW_PENDING", source, verified,
    revision: 1, reviewRequested: open, requestMessage: null, actions: noActions,
    proposal: scenario === "merge-proposal" ? { message: "가상 통합 제안입니다.", proposedAt: timestamp(now), responseDueAt: timestamp(now + week) } : null,
    proposalResponse: null, reviewOpening: open ? { origin: inPlace ? "IN_PLACE_REGISTRATION" : "SOURCE_REQUEST", openedAt: timestamp(now) } : null,
    decisionDueAt: timestamp(now + week), rejectionOrigin: null, rejectionReason: null,
    rejectedAt: null, appealDueAt: null, appealSubmittedAt: null, finalizedAt: null,
    finalizedMemberCount: null,
  };
}

const emptyCapabilities = {
  canReview: false, canEditPosition: false, canManagePermissions: false, canAssignRepresentative: false,
  canDecideManualSettings: false, canApproveRepresentatives: false, canFinalize: false,
};

function initialReview(inPlace: boolean): CompanyMergeReview {
  const members = [0, 1, 2].map(index => {
    const member: CompanyMergeMember = {
      membershipId: 9701 + index, displayName: `가상 원본 팀원 ${index + 1}`, sourcePositionId: index === 0 ? 11 : 12,
      sourcePositionType: index === 0 ? "REPRESENTATIVE" : "CUSTOM", sourcePositionName: index === 0 ? "대표자" : "사원",
      decision: "PENDING", draft: null,
    };
    return { ...member, draft: defaultCompanyMergeDraft(member) };
  });
  return {
    members, settings: inPlace ? null : { userConfirmedIndustryCount: 2, manualCapabilityCount: 0, manualCertificationCount: 1, hasBidNoticePreference: false },
    settingsDecision: inPlace ? "NOT_APPLICABLE" : "PENDING", representativeApproval: "NOT_REQUIRED", capabilities: emptyCapabilities,
  };
}

function readStoredCase(value: unknown, companyId: number, caseId: number): CompanyMergeCase | null {
  if (!isRecord(value) || !isRecord(value.source) || !isRecord(value.verified)) return null;
  try {
    const review = value.review as CompanyMergeReview | undefined;
    const reviewFields = review ? {
      members: review.members.map(({ membershipId, draft, ...member }) => ({
        ...member, sourceMembershipId: membershipId, targetRepresentative: draft?.representative ?? null,
        targetPositionId: draft?.targetPositionId ?? null, targetPositionName: draft?.targetPositionName ?? null,
        permissionPreset: draft?.permissionPreset ?? null, extraPermissions: draft?.extraPermissionCodes ?? [],
      })),
      manualSettings: review.settings, manualSettingsDecision: review.settingsDecision,
      actions: { ...noActions, ...review.capabilities, representativeApprovalState: review.representativeApproval },
    } : {};
    return mapCompanyMergeCase({ ...value, sourceCompanyId: value.source.id, sourceCompanyName: value.source.name,
      verifiedCompanyId: value.verified.id, verifiedCompanyName: value.verified.name, ...reviewFields }, companyId, caseId);
  } catch { return null; }
}

function withActions(value: CompanyMergeCase, companyId: number, permissions: readonly string[], now: number, representative = false): CompanyMergeCase {
  const pending = value.type === "CROSS_COMPANY" && value.status === "REVIEW_PENDING" && !value.reviewOpening && !value.reviewRequested;
  const source = value.type === "CROSS_COMPANY" && companyId === value.source.id;
  const beforeDue = now < Date.parse(value.proposal?.responseDueAt ?? value.decisionDueAt ?? "");
  const requestable = pending && beforeDue && permissions.includes("COMPANY_MERGE_REQUEST");
  const { review: stored, ...base } = value;
  const result: CompanyMergeCase = { ...base, rejectionReason: source ? value.rejectionReason : null, actions: {
    canRequest: source ? requestable : null,
    canRespondToProposal: source ? requestable && value.proposal !== null : null,
    canPropose: source ? null : pending && beforeDue && !value.proposal && permissions.includes("COMPANY_MERGE_REVIEW"),
    canReject: source ? null : value.type === "CROSS_COMPANY" && value.status === "REVIEW_PENDING"
      && value.reviewOpening !== null && permissions.includes("COMPANY_MERGE_REVIEW"),
    canAppeal: source ? value.status === "REJECTED" && permissions.includes("COMPANY_APPEAL_SUBMIT")
      && value.appealDueAt !== null && now < Date.parse(value.appealDueAt) : null,
  } };
  if (!value.reviewOpening || value.status !== "REVIEW_PENDING" || value.verified.id !== companyId || !permissions.includes("COMPANY_MERGE_REVIEW")) return result;
  const review = stored ?? initialReview(value.type === "IN_PLACE_MEMBER_REVIEW");
  const { presets } = teamCatalogFixture();
  const adminLeaves = presets.find(preset => preset.role === "ADMIN")!.permissionCodes;
  const admin = adminLeaves.every(code => permissions.includes(code));
  const approvedAdmin = review.members.some(({ decision, draft }) => {
    if (decision !== "APPROVED" || !draft) return false;
    const preset = presets.find(item => item.role === draft.permissionPreset);
    return adminLeaves.every(code => preset?.permissionCodes.includes(code) || draft.extraPermissionCodes.includes(code));
  });
  return { ...result, review: { ...review, capabilities: {
    canReview: true,
    canEditPosition: permissions.includes("COMPANY_MEMBER_PROFILE_EDIT"),
    canManagePermissions: permissions.includes("COMPANY_MEMBER_PERMISSION_MANAGE"),
    canAssignRepresentative: admin,
    canDecideManualSettings: value.type === "CROSS_COMPANY" && permissions.includes("COMPANY_INFORMATION_EDIT"),
    canApproveRepresentatives: representative && review.representativeApproval === "REQUIRED",
    canFinalize: (admin || approvedAdmin) && review.members.every(member => member.decision !== "PENDING")
      && review.settingsDecision !== "PENDING" && review.representativeApproval !== "REQUIRED",
  } } };
}

function notFound(): never {
  throw new ApiError(404, "COMPANY_MERGE_CASE_NOT_FOUND", "이 통합 사건에 접근할 수 없어요.");
}

type MockTeam = Pick<CompanyTeamRepository, "getCurrentCompanyPermissions"> & Partial<
  Pick<CompanyTeamRepository, "getCompanyTeamMember" | "getCompanyPermissionCatalog"> & Pick<CompanyTeamManagementRepository, "getCompanyTeamPositions">
>;

export function createMockCompanyMerge(runtime: MockRuntime, team: MockTeam): CompanyMergeRepository {
  async function context(access: AuthAccess, companyId: number, signal?: AbortSignal) {
    const account = await mockAccount(runtime, access, "company", signal);
    const current = await team.getCurrentCompanyPermissions(access, companyId, signal);
    signal?.throwIfAborted();
    access.assertRequestScope?.();
    if (account !== access.getAccountKey()) throw new ApiError(401, "ACCOUNT_CHANGED", "로그인 계정이 변경됐어요.");
    return { account, current };
  }

  function record(account: string, companyId: number, now: number) {
    const candidate = fixture(runtime.scenario("company"), account, now);
    if (!candidate || mockMergeCompanyId(runtime.scenario("company"), account) !== companyId) return null;
    const stored = runtime.store.read(account, domain, () => candidate, (raw): raw is CompanyMergeCase => readStoredCase(raw, companyId, candidate.caseId) !== null);
    const value = readStoredCase(stored, companyId, candidate.caseId) ?? candidate;
    if (value.type !== "CROSS_COMPANY" || value.status !== "REVIEW_PENDING" || value.reviewOpening || value.reviewRequested) return value;
    // Only the mock simulates the server's scheduled transitions using its injected clock.
    if (value.proposal && now >= Date.parse(value.proposal.responseDueAt)) {
      value.reviewOpening = { origin: "TARGET_PROPOSAL_TIMEOUT", openedAt: timestamp(now) };
      value.decisionDueAt = timestamp(now + week);
    } else if (!value.proposal && value.decisionDueAt && now >= Date.parse(value.decisionDueAt)) {
      value.status = "CLEANUP_PENDING";
    } else return value;
    value.revision += 1;
    runtime.store.write(account, domain, value);
    return value;
  }

  async function read(access: AuthAccess, companyId: number, signal?: AbortSignal) {
    const { account, current } = await context(access, companyId, signal);
    const now = runtime.now();
    const value = record(account, companyId, now);
    if (!value) return null;
    if (value.type === "CROSS_COMPANY" && companyId === value.verified.id && !current.permissionCodes.includes("COMPANY_MERGE_REVIEW")) return null;
    const representative = await isRepresentative(access, value, current, signal);
    return withActions(value, companyId, current.permissionCodes, now, representative);
  }

  async function isRepresentative(access: AuthAccess, value: CompanyMergeCase, actor: Awaited<ReturnType<MockTeam["getCurrentCompanyPermissions"]>>, signal?: AbortSignal) {
    if (!value.reviewOpening || value.verified.id !== actor.companyId || !actor.permissionCodes.includes("COMPANY_MERGE_REVIEW")) return false;
    const member = await team.getCompanyTeamMember?.(access, actor.companyId, actor.membershipId, signal);
    signal?.throwIfAborted();
    access.assertRequestScope?.();
    return member?.positionType === "REPRESENTATIVE";
  }

  function apply(value: CompanyMergeCase, action: Exclude<CompanyMergeAction, CompanyMergeReviewAction | { kind: "finalize" }>, now: number) {
    if (action.kind === "propose") {
      value.proposal = { message: action.message, proposedAt: timestamp(now), responseDueAt: timestamp(now + week) };
    } else if (action.kind === "request") {
      value.reviewRequested = true;
      value.requestMessage = action.message;
      value.reviewOpening = { origin: "SOURCE_REQUEST", openedAt: timestamp(now) };
      value.decisionDueAt = timestamp(now + week);
    } else if (action.kind === "accept") {
      value.proposalResponse = { decision: "ACCEPT", respondedAt: timestamp(now), reason: null };
      value.reviewOpening = { origin: "SOURCE_ACCEPTED", openedAt: timestamp(now) };
      value.decisionDueAt = timestamp(now + week);
    } else if (action.kind === "decline") {
      value.proposalResponse = { decision: "DECLINE", respondedAt: timestamp(now), reason: action.reason };
      value.rejectionOrigin = "SOURCE_PROPOSAL_DECLINED";
    } else if (action.kind === "reject") {
      value.rejectionOrigin = "TARGET_REVIEW_REJECTED";
      value.rejectionReason = action.reason;
    }
    if (action.kind === "decline" || action.kind === "reject") {
      value.status = "REJECTED";
      value.rejectedAt = timestamp(now);
      value.appealDueAt = timestamp(now + appealWindow);
      value.appealSubmittedAt = null;
    }
    value.revision += 1;
  }

  async function applyReview(access: AuthAccess, review: CompanyMergeReview, action: CompanyMergeReviewAction, value: CompanyMergeCase, permissions: string[], signal?: AbortSignal) {
    if (action.kind === "representative-approval") return { ...review, representativeApproval: "APPROVED" as const };
    let members = review.members;
    if (action.kind === "members") {
      const options = action.decision === "APPROVE" ? {
        catalog: await team.getCompanyPermissionCatalog?.(access, signal) ?? teamCatalogFixture(),
        positions: await team.getCompanyTeamPositions?.(access, value.verified.id, signal) ?? [],
      } : undefined;
      const planned = new Map(planCompanyMergeMemberDecision(review, action, permissions, options).map(member => [member.membershipId, member]));
      members = members.map(member => planned.get(member.membershipId) ?? member);
    }
    return { ...review, members, settingsDecision: action.kind === "settings" ? action.decision : review.settingsDecision,
      representativeApproval: companyMergeRepresentativeCandidates(members, value.type).length ? "REQUIRED" as const : "NOT_REQUIRED" as const };
  }

  return {
    async getCurrentCompanyMergeCase(access, companyId, signal) {
      requireMergeIds(companyId);
      const value = await read(access, companyId, signal);
      return value && currentStatuses.has(value.status) ? value : null;
    },
    async getCompanyMergeCase(access, companyId, caseId, signal) {
      requireMergeIds(companyId, caseId);
      const value = await read(access, companyId, signal);
      if (!value || value.caseId !== caseId) notFound();
      return value;
    },
    async submitCompanyMerge(access, companyId, caseId, expectedRevision, input, signal) {
      requireMergeIds(companyId, caseId, expectedRevision);
      const action = normalizeCompanyMergeAction(input);
      return serializeTeamMockCommand(runtime, access, async () => {
        const { account, current } = await context(access, companyId, signal);
        const now = runtime.now();
        const value = record(account, companyId, now);
        if (!value || value.caseId !== caseId) notFound();
        const permissions = current.permissionCodes;
        const reviewAction = isCompanyMergeReviewAction(action);
        const leaf = reviewAction || action.kind === "propose" || action.kind === "finalize" || action.kind === "reject"
          ? "COMPANY_MERGE_REVIEW" : "COMPANY_MERGE_REQUEST";
        if (!permissions.includes(leaf)) throw new ApiError(403, "COMPANY_MERGE_REVIEW_FORBIDDEN", "통합 요청을 처리할 권한이 없어요.");
        if ((action.kind === "finalize" || action.kind === "reject") && companyId !== value.verified.id) notFound();
        const representative = reviewAction && await isRepresentative(access, value, current, signal);
        const latest = withActions(value, companyId, permissions, now, representative);
        if (action.kind === "finalize" && value.status === "FINALIZED") return latest;
        if (value.revision !== expectedRevision || !canSubmitCompanyMerge(latest, companyId, permissions, action.kind)) {
          throw new ApiError(409, "COMPANY_MERGE_REVISION_CONFLICT", "통합 요청의 최신 상태를 확인해 주세요.");
        }
        if (action.kind === "finalize") {
          value.status = "FINALIZED";
          value.finalizedAt = timestamp(now);
          value.finalizedMemberCount = latest.review!.members.filter(member => member.decision === "APPROVED").length;
          value.revision += 1;
        } else if (reviewAction) {
          value.review = await applyReview(access, latest.review!, action, value, permissions, signal);
          value.revision += 1;
        } else apply(value, action, now);
        signal?.throwIfAborted();
        access.assertRequestScope?.();
        if (account !== access.getAccountKey()) throw new ApiError(401, "ACCOUNT_CHANGED", "로그인 계정이 변경됐어요.");
        runtime.store.write(account, domain, value);
        return withActions(value, companyId, permissions, now, representative);
      });
    },
  };
}
