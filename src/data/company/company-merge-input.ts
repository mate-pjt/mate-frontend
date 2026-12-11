import { ApiError } from "../shared/errors";
import type { CompanyMergeAction, CompanyMergeCase, CompanyMergeMemberDraft, CompanyMergeReviewAction } from "./company-merge-contracts";
import { companyMergeRepresentativeCandidates } from "./company-merge-review";
import { normalizeTeamPositionName } from "./team-position-input";

export function isMergeId(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

export function requireMergeIds(...values: number[]) {
  if (!values.every(isMergeId)) throw new ApiError(400, "MERGE_INPUT_INVALID", "회사와 통합 요청 정보를 다시 확인해 주세요.");
}

export const companyMergeRejectionReasonLimit = 500;

export function normalizeCompanyMergeAction(action: CompanyMergeAction): CompanyMergeAction {
  if (isCompanyMergeReviewAction(action)) return normalizeReviewAction(action);
  if (action.kind === "accept" || action.kind === "finalize") return { kind: action.kind };
  const hasReason = action.kind === "decline" || action.kind === "reject";
  const value = hasReason ? action.reason : action.message;
  // Match Kotlin trim and isISOControl, including legacy U+FEFF handling.
  const text = typeof value === "string" ? value.replace(/^[\p{Z}\u0009-\u000d\u001c-\u001f]+|[\p{Z}\u0009-\u000d\u001c-\u001f]+$/gu, "") : "";
  const limit = hasReason ? companyMergeRejectionReasonLimit : 1000;
  if ((value !== null && typeof value !== "string") || (value?.length ?? 0) > limit
    || (hasReason && !text) || /[\u0000-\u001f\u007f-\u009f]/.test(text)) {
    throw new ApiError(400, "MERGE_INPUT_INVALID", hasReason ? "거절 사유를 줄바꿈 없이 1~500자로 입력해 주세요." : "전달 메시지는 줄바꿈 없이 1,000자까지 입력할 수 있어요.");
  }
  return hasReason ? { kind: action.kind, reason: text } : { kind: action.kind, message: text || null };
}

export function isCompanyMergeReviewAction(action: CompanyMergeAction): action is CompanyMergeReviewAction {
  return action.kind === "members" || action.kind === "settings" || action.kind === "representative-approval";
}

function invalidReview(): never {
  throw new ApiError(400, "MERGE_REVIEW_INVALID", "검토할 팀원과 직급·권한을 확인해 주세요.");
}

function normalizeDraft(draft: CompanyMergeMemberDraft): CompanyMergeMemberDraft {
  const { representative, targetPositionId, targetPositionName, permissionPreset, extraPermissionCodes } = draft;
  if (typeof representative !== "boolean" || !["VIEWER", "AGENT", "ADMIN"].includes(permissionPreset)
    || !Array.isArray(extraPermissionCodes) || extraPermissionCodes.length > 30
    || new Set(extraPermissionCodes).size !== extraPermissionCodes.length
    || extraPermissionCodes.some(code => typeof code !== "string" || !/^[A-Z][A-Z0-9_]*$/.test(code))) invalidReview();
  if (representative) {
    if (targetPositionId !== null || targetPositionName !== null || permissionPreset !== "ADMIN" || extraPermissionCodes.length) invalidReview();
    return draft;
  }
  if ((targetPositionId === null) === (targetPositionName === null)) invalidReview();
  if (targetPositionId !== null) requireMergeIds(targetPositionId);
  return { representative, targetPositionId, targetPositionName: targetPositionName === null ? null : normalizeTeamPositionName(targetPositionName),
    permissionPreset, extraPermissionCodes: [...extraPermissionCodes] };
}

function normalizeReviewAction(action: CompanyMergeReviewAction): CompanyMergeReviewAction {
  if (action.kind === "representative-approval") return { kind: action.kind };
  if (action.kind === "settings") {
    if (action.decision !== "TRANSFER" && action.decision !== "SKIP") invalidReview();
    return { kind: action.kind, decision: action.decision };
  }
  const { selection, decision, draft } = action;
  if (!selection || typeof selection !== "object") invalidReview();
  switch (selection.kind) {
    case "single": requireMergeIds(selection.membershipId); break;
    case "position": requireMergeIds(selection.sourcePositionId); break;
    case "selected":
      if (!Array.isArray(selection.membershipIds) || !selection.membershipIds.length || selection.membershipIds.length > 200
        || new Set(selection.membershipIds).size !== selection.membershipIds.length) invalidReview();
      requireMergeIds(...selection.membershipIds);
      break;
    default: invalidReview();
  }
  if (decision === "REJECT" && draft === null) return { kind: action.kind, selection, decision, draft: null };
  if (decision !== "APPROVE" || (draft !== null && (!draft || typeof draft !== "object"))) invalidReview();
  return { kind: action.kind, selection, decision, draft: draft === null ? null : normalizeDraft(draft) };
}

export function canSubmitCompanyMerge(value: CompanyMergeCase, companyId: number, permissions: readonly string[], kind: CompanyMergeAction["kind"]): boolean {
  if (kind === "members" || kind === "settings" || kind === "representative-approval" || kind === "finalize" || kind === "reject") {
    const review = value.review;
    if (!review || value.verified.id !== companyId || value.status !== "REVIEW_PENDING" || !value.reviewOpening
      || !permissions.includes("COMPANY_MERGE_REVIEW")) return false;
    if (kind === "reject") return value.type === "CROSS_COMPANY" && review.capabilities.canReview && value.actions.canReject === true;
    if (kind === "representative-approval") return review.capabilities.canApproveRepresentatives && review.representativeApproval === "REQUIRED"
      && companyMergeRepresentativeCandidates(review.members, value.type).length > 0;
    if (kind === "settings") return value.type === "CROSS_COMPANY" && review.settings !== null && review.capabilities.canReview && review.capabilities.canDecideManualSettings
      && permissions.includes("COMPANY_INFORMATION_EDIT") && review.members.every(member => member.decision !== "PENDING");
    if (kind === "finalize") return review.capabilities.canReview && review.capabilities.canFinalize
      && review.members.every(member => member.decision !== "PENDING")
      && review.settingsDecision !== "PENDING" && review.representativeApproval !== "REQUIRED";
    return review.capabilities.canReview;
  }
  if (value.type !== "CROSS_COMPANY" || value.status !== "REVIEW_PENDING" || value.reviewOpening || value.reviewRequested) return false;
  if (kind === "propose") {
    return companyId === value.verified.id && permissions.includes("COMPANY_MERGE_REVIEW") && value.actions.canPropose === true && value.proposal === null;
  }
  if (companyId !== value.source.id || !permissions.includes("COMPANY_MERGE_REQUEST") || value.proposalResponse) return false;
  return kind === "request" ? value.actions.canRequest === true : value.actions.canRespondToProposal === true && value.proposal !== null;
}
