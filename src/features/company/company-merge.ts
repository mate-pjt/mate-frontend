import * as company from "@/data/company/client";
import { canSubmitCompanyMerge, isCompanyMergeReviewAction, normalizeCompanyMergeAction, planCompanyMergeMemberDecision, sameTeamPermissions } from "@/data/company/contracts";
import type { CompanyMergeAction, CompanyMergeCase, CompanyMergeMember, CompanyMergeMemberDraft, CompanyMergeRepository, CompanyMergeReviewAction, CompanyMergeReviewOptions, CompanyTeamManagementRepository, CompanyTeamRepository, CurrentCompanyPermissions } from "@/data/company/contracts";
import { ApiError } from "@/data/shared/errors";
import type { AuthAccess } from "@/data/shared/http";

type Repository = CompanyMergeRepository & Pick<CompanyTeamRepository, "getCompanyTeamContext" | "getCurrentCompanyPermissions" | "getCompanyPermissionCatalog">
  & Pick<CompanyTeamManagementRepository, "getCompanyTeamPositions">;
export type CompanyMergeSnapshot = {
  status: "case"; value: CompanyMergeCase; actor: CurrentCompanyPermissions; sessionWarning?: boolean;
};
export type CompanyMergeView = CompanyMergeSnapshot | { status: "no-company" | "empty" | "unavailable" };
export type CompanyMergeReference = { caseId: number; companyId: number; membershipId: number; sourceId: number; verifiedId: number; revision: number };

export function companyMergeReference({ value, actor }: CompanyMergeSnapshot): CompanyMergeReference {
  return { caseId: value.caseId, companyId: actor.companyId, membershipId: actor.membershipId, sourceId: value.source.id, verifiedId: value.verified.id, revision: value.revision };
}

export class CompanyMergeUnconfirmed extends Error {
  constructor() { super("통합 요청의 처리 결과를 확인하지 못했어요."); }
}

function changed(): never {
  throw new ApiError(409, "MERGE_CONTEXT_CHANGED", "회사나 통합 요청의 최신 상태를 확인해 주세요.");
}

function scopedAccess(access: AuthAccess, signal: AbortSignal, isCurrent: () => boolean) {
  const account = access.getAccountKey();
  return { ...access, assertRequestScope() {
    signal.throwIfAborted();
    if (!account || account !== access.getAccountKey() || !isCurrent()) throw new DOMException("aborted", "AbortError");
    access.assertRequestScope?.();
  } };
}

function matches(value: CompanyMergeCase, reference: CompanyMergeReference) {
  return value.caseId === reference.caseId && value.source.id === reference.sourceId && value.verified.id === reference.verifiedId;
}

function sameActor(before: CurrentCompanyPermissions, after: CurrentCompanyPermissions | null) {
  return after !== null && before.companyId === after.companyId && before.membershipId === after.membershipId
    && sameTeamPermissions(before.permissionCodes, after.permissionCodes);
}

async function readActor(repository: Repository, access: ReturnType<typeof scopedAccess>, signal: AbortSignal) {
  access.assertRequestScope();
  const { companyId } = await repository.getCompanyTeamContext(access, signal);
  access.assertRequestScope();
  if (companyId === null) return null;
  const actor = await repository.getCurrentCompanyPermissions(access, companyId, signal);
  access.assertRequestScope();
  if (actor.companyId !== companyId) changed();
  return actor;
}

export async function loadCompanyMerge(access: AuthAccess, signal: AbortSignal, isCurrent: () => boolean,
  reference?: CompanyMergeReference, repository: Repository = company): Promise<CompanyMergeView> {
  const scoped = scopedAccess(access, signal, isCurrent);
  const actor = await readActor(repository, scoped, signal);
  if (!actor) return { status: "no-company" };
  if (reference && (actor.companyId !== reference.companyId || actor.membershipId !== reference.membershipId)) changed();
  const value = reference ? await repository.getCompanyMergeCase(scoped, actor.companyId, reference.caseId, signal)
    : await repository.getCurrentCompanyMergeCase(scoped, actor.companyId, signal);
  const latest = await readActor(repository, scoped, signal);
  if (!latest || latest.companyId !== actor.companyId || latest.membershipId !== actor.membershipId) changed();

  const canReview = latest.permissionCodes.includes("COMPANY_MERGE_REVIEW");
  const couldReview = actor.permissionCodes.includes("COMPANY_MERGE_REVIEW");
  if (!value) return { status: canReview && couldReview ? "empty" : "unavailable" };
  if (value.verified.id === latest.companyId) {
    // An in-place case can also be read through the server's source-member view.
    if (value.type === "CROSS_COMPANY" && (!canReview || !couldReview)) {
      throw new ApiError(403, "MERGE_READ_FORBIDDEN", "현재 회사의 통합 검토 권한을 확인해 주세요.");
    }
    if (canReview !== couldReview) changed();
  }
  if (reference && (!matches(value, reference) || value.revision < reference.revision)) changed();
  if (value.review) {
    if (!canReview || value.verified.id !== latest.companyId) {
      return { status: "case", value: { ...value, review: undefined }, actor: latest };
    }
    if (!sameActor(actor, latest)) changed();
  }
  return { status: "case", value, actor: latest };
}

export async function loadCompanyMergeReviewOptions(access: AuthAccess, signal: AbortSignal, isCurrent: () => boolean,
  snapshot: CompanyMergeSnapshot, repository: Repository = company): Promise<CompanyMergeReviewOptions> {
  const scoped = scopedAccess(access, signal, isCurrent);
  const { value, actor } = snapshot;
  if (!canSubmitCompanyMerge(value, actor.companyId, actor.permissionCodes, "members")) changed();
  const current = await readActor(repository, scoped, signal);
  if (!sameActor(actor, current)) changed();
  const [catalog, positions] = await Promise.all([
    repository.getCompanyPermissionCatalog(scoped, signal),
    repository.getCompanyTeamPositions(scoped, actor.companyId, signal),
  ]);
  if (!sameActor(actor, await readActor(repository, scoped, signal))) changed();
  return { catalog, positions };
}

function sameDraft(actual: CompanyMergeMemberDraft | null, expected: CompanyMergeMemberDraft | null) {
  return actual === null || expected === null ? actual === expected
    : actual.representative === expected.representative && actual.targetPositionId === expected.targetPositionId
    && actual.targetPositionName === expected.targetPositionName && actual.permissionPreset === expected.permissionPreset
    && sameTeamPermissions(actual.extraPermissionCodes, expected.extraPermissionCodes);
}

function matchesReviewReceipt(value: CompanyMergeCase, action: CompanyMergeReviewAction, planned: CompanyMergeMember[]) {
  const review = value.review;
  if (!review) return false;
  if (action.kind === "settings") return review.settingsDecision === action.decision;
  if (action.kind === "representative-approval") return review.representativeApproval === "APPROVED";
  const actualMembers = new Map(review.members.map(row => [row.membershipId, row]));
  return planned.length > 0 && planned.every(expected => {
    const actual = actualMembers.get(expected.membershipId);
    return actual?.decision === expected.decision && sameDraft(actual.draft, expected.draft);
  });
}

function matchesReceipt(value: CompanyMergeCase, action: Exclude<CompanyMergeAction, CompanyMergeReviewAction>): boolean {
  switch (action.kind) {
    case "request": return value.reviewRequested && value.reviewOpening !== null && value.requestMessage === action.message;
    case "propose": return value.proposal !== null && value.proposal.message === action.message;
    case "accept": return value.proposalResponse?.decision === "ACCEPT" && value.reviewOpening !== null;
    case "decline": return value.proposalResponse?.decision === "DECLINE" && value.proposalResponse.reason === action.reason;
    case "reject": return value.status === "REJECTED" && value.rejectionOrigin === "TARGET_REVIEW_REJECTED"
      && value.rejectedAt !== null && value.appealDueAt !== null && Date.parse(value.appealDueAt) > Date.parse(value.rejectedAt);
    case "finalize": return value.status === "FINALIZED" && value.finalizedAt !== null && value.finalizedMemberCount !== null;
  }
}

export async function readCompanyMergeFinalization(access: AuthAccess, signal: AbortSignal, isCurrent: () => boolean,
  reference: CompanyMergeReference, repository: Repository = company): Promise<CompanyMergeSnapshot> {
  const scoped = scopedAccess(access, signal, isCurrent);
  scoped.assertRequestScope();
  if (reference.companyId !== reference.verifiedId) changed();
  const value = await repository.getCompanyMergeCase(scoped, reference.companyId, reference.caseId, signal);
  scoped.assertRequestScope();
  if (!matches(value, reference) || value.revision < reference.revision || !matchesReceipt(value, { kind: "finalize" })) {
    throw new CompanyMergeUnconfirmed();
  }
  // The API refreshes the session here. The mock only reads its own account's company.
  const context = await repository.getCompanyTeamContext(scoped, signal).catch((error: unknown) => {
    scoped.assertRequestScope();
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) throw error;
    return null;
  });
  scoped.assertRequestScope();
  if (context && context.companyId !== reference.companyId) changed();
  const actor = await repository.getCurrentCompanyPermissions(scoped, reference.companyId, signal);
  scoped.assertRequestScope();
  if (actor.companyId !== reference.companyId || actor.membershipId !== reference.membershipId) changed();
  if (!actor.permissionCodes.includes("COMPANY_MERGE_REVIEW")) {
    throw new ApiError(403, "MERGE_READ_FORBIDDEN", "현재 회사의 통합 검토 권한을 확인해 주세요.");
  }
  return { status: "case", value, actor, ...(context === null ? { sessionWarning: true } : {}) };
}

export async function submitCurrentCompanyMerge(access: AuthAccess, signal: AbortSignal, isCurrent: () => boolean,
  reference: CompanyMergeReference, input: CompanyMergeAction, repository: Repository = company): Promise<CompanyMergeSnapshot> {
  const action = normalizeCompanyMergeAction(input);
  const scoped = scopedAccess(access, signal, isCurrent);
  const exact = action.kind === "finalize" || action.kind === "reject";
  const latest = await loadCompanyMerge(scoped, signal, isCurrent, exact ? reference : undefined, repository);
  if (latest.status !== "case" || !matches(latest.value, reference) || latest.value.revision !== reference.revision
    || latest.actor.companyId !== reference.companyId || latest.actor.membershipId !== reference.membershipId) changed();
  if (!canSubmitCompanyMerge(latest.value, latest.actor.companyId, latest.actor.permissionCodes, action.kind)) {
    throw new ApiError(403, "MERGE_ACTION_UNAVAILABLE", "현재 상태나 권한으로 통합 요청을 처리할 수 없어요.");
  }
  const planned = action.kind === "members" ? planCompanyMergeMemberDecision(latest.value.review!, action, latest.actor.permissionCodes,
    action.decision === "APPROVE" ? await loadCompanyMergeReviewOptions(scoped, signal, isCurrent, latest, repository) : undefined) : [];
  try {
    const value = await repository.submitCompanyMerge(scoped, reference.companyId, reference.caseId, reference.revision, action, signal);
    scoped.assertRequestScope();
    if (!matches(value, reference) || value.revision <= reference.revision) throw new CompanyMergeUnconfirmed();
    if (isCompanyMergeReviewAction(action)) {
      if (value.revision !== reference.revision + 1 || !matchesReviewReceipt(value, action, planned)
        || !sameActor(latest.actor, await readActor(repository, scoped, signal))) throw new CompanyMergeUnconfirmed();
    } else if (!matchesReceipt(value, action)) throw new CompanyMergeUnconfirmed();
    if (action.kind === "finalize") {
      const completion = await readCompanyMergeFinalization(scoped, signal, isCurrent, { ...reference, revision: value.revision }, repository);
      if (completion.value.finalizedMemberCount !== value.finalizedMemberCount) throw new CompanyMergeUnconfirmed();
      return completion;
    }
    if (action.kind === "reject") {
      if (value.revision !== reference.revision + 1) throw new CompanyMergeUnconfirmed();
      const confirmed = await loadCompanyMerge(scoped, signal, isCurrent, reference, repository);
      if (confirmed.status !== "case" || confirmed.value.revision < value.revision
        || (confirmed.value.status !== "REJECTED" && confirmed.value.status !== "APPEAL_SUBMITTED")
        || confirmed.value.rejectionOrigin !== value.rejectionOrigin || confirmed.value.rejectedAt !== value.rejectedAt
        || confirmed.value.appealDueAt !== value.appealDueAt) throw new CompanyMergeUnconfirmed();
      return confirmed;
    }
    return { status: "case", value, actor: latest.actor };
  } catch (error) {
    if (error instanceof ApiError && (error.status === 0 || error.status === 404 || error.status === 408 || error.status >= 500 || (error.status >= 200 && error.status < 300))) {
      throw new CompanyMergeUnconfirmed();
    }
    throw error;
  }
}
