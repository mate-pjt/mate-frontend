import { ApiError } from "../shared/errors";
import type { HttpClient } from "../shared/http";
import type { CompanyMergeCase, CompanyMergeMember, CompanyMergeRepository, CompanyMergeReview, CompanyMergeReviewAction, CompanyMergeStatus } from "./company-merge-contracts";
import { companyMergeRejectionReasonLimit, isCompanyMergeReviewAction, isMergeId, normalizeCompanyMergeAction, requireMergeIds } from "./company-merge-input";
import { timestamp } from "./team-api";

function invalid(): never {
  throw new ApiError(0, "MERGE_RESPONSE_INVALID", "통합 요청의 상태를 확인하지 못했어요. 다시 조회해 주세요.");
}

function object(value: unknown): Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) invalid();
  return value as Record<string, unknown>;
}

function parseEnum<const T extends string>(value: unknown, options: readonly T[]): T {
  const match = options.find(option => option === value);
  if (match === undefined) invalid();
  return match;
}

function time(value: unknown) {
  if (!timestamp(value)) invalid();
  return value;
}

function optionalTime(value: unknown) {
  return value == null ? null : time(value);
}

function optionalText(value: unknown, limit: number) {
  if (value == null) return null;
  if (typeof value !== "string" || value.length > limit) invalid();
  return value;
}

function capability(value: unknown) {
  if (value == null) return null;
  if (typeof value !== "boolean") invalid();
  return value;
}

function readProposal(value: unknown): CompanyMergeCase["proposal"] {
  if (value == null) return null;
  const proposal = object(value);
  const proposedAt = time(proposal.proposedAt);
  const responseDueAt = time(proposal.responseDueAt);
  if (Date.parse(responseDueAt) <= Date.parse(proposedAt)) invalid();
  return { message: optionalText(proposal.message, 1000), proposedAt, responseDueAt };
}

function readProposalResponse(value: unknown): CompanyMergeCase["proposalResponse"] {
  if (value == null) return null;
  const response = object(value);
  const decision = parseEnum(response.decision, ["ACCEPT", "DECLINE"]);
  const reason = optionalText(response.reason, companyMergeRejectionReasonLimit);
  if (decision === "DECLINE" ? !reason : reason !== null) invalid();
  return { decision, respondedAt: time(response.respondedAt), reason };
}

function readOpening(value: unknown): CompanyMergeCase["reviewOpening"] {
  if (value == null) return null;
  const opening = object(value);
  const origin = parseEnum(opening.origin, ["SOURCE_REQUEST", "SOURCE_ACCEPTED", "TARGET_PROPOSAL_TIMEOUT", "IN_PLACE_REGISTRATION", "ADMIN_REVIEW_REQUIRED"]);
  return { openedAt: time(opening.openedAt), origin };
}

function count(value: unknown): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) invalid();
  return value;
}

function readMember(raw: unknown): CompanyMergeMember {
  const row = object(raw);
  const { sourceMembershipId, sourcePositionId, sourcePositionName, displayName } = row;
  if (!isMergeId(sourceMembershipId) || !isMergeId(sourcePositionId) || typeof sourcePositionName !== "string"
    || !sourcePositionName.trim() || typeof displayName !== "string") invalid();
  const decision = parseEnum(row.decision, ["PENDING", "APPROVED", "REJECTED"]);
  const sourcePositionType = parseEnum(row.sourcePositionType, ["CUSTOM", "REPRESENTATIVE"]);
  const { targetRepresentative, targetPositionId, targetPositionName, permissionPreset, extraPermissions } = row;
  if (!Array.isArray(extraPermissions) || extraPermissions.some(code => typeof code !== "string" || !/^[A-Z][A-Z0-9_]*$/.test(code))
    || new Set(extraPermissions).size !== extraPermissions.length) invalid();
  const member = { membershipId: sourceMembershipId, sourcePositionId, sourcePositionName, sourcePositionType, displayName, decision };
  if (targetRepresentative == null && targetPositionId == null && targetPositionName == null && permissionPreset == null && !extraPermissions.length) {
    if (decision === "APPROVED") invalid();
    return { ...member, draft: null };
  }
  const preset = parseEnum(permissionPreset, ["VIEWER", "AGENT", "ADMIN"]);
  const name = optionalText(targetPositionName, 30);
  const id = targetPositionId ?? null;
  if (decision === "REJECTED" || typeof targetRepresentative !== "boolean" || (id !== null && !isMergeId(id)) || (name !== null && !name.trim())) invalid();
  if (targetRepresentative ? id !== null || name !== null || preset !== "ADMIN" || extraPermissions.length > 0
    : (id === null) === (name === null)) invalid();
  return { ...member, draft: { representative: targetRepresentative, targetPositionId: id, targetPositionName: name,
    permissionPreset: preset, extraPermissionCodes: [...extraPermissions] } };
}

function readReview(value: Record<string, unknown>, actions: Record<string, unknown>, inPlace: boolean): CompanyMergeReview {
  if (!Array.isArray(value.members)) invalid();
  const members = value.members.map(readMember);
  if (new Set(members.map(row => row.membershipId)).size !== members.length) invalid();
  const summary = inPlace || value.manualSettings == null ? null : object(value.manualSettings);
  if (summary && typeof summary.hasBidNoticePreference !== "boolean") invalid();
  const settings = summary && typeof summary.hasBidNoticePreference === "boolean" ? {
    userConfirmedIndustryCount: count(summary.userConfirmedIndustryCount),
    manualCapabilityCount: count(summary.manualCapabilityCount),
    manualCertificationCount: count(summary.manualCertificationCount),
    hasBidNoticePreference: summary.hasBidNoticePreference,
  } : null;
  const settingsDecision = parseEnum(value.manualSettingsDecision, ["PENDING", "TRANSFER", "SKIP", "NOT_APPLICABLE"]);
  if (inPlace !== (settingsDecision === "NOT_APPLICABLE")) invalid();
  return {
    members, settings, settingsDecision,
    representativeApproval: parseEnum(actions.representativeApprovalState, ["NOT_REQUIRED", "REQUIRED", "APPROVED"]),
    capabilities: {
      canReview: capability(actions.canReview) === true,
      canEditPosition: capability(actions.canEditPosition) === true,
      canManagePermissions: capability(actions.canManagePermissions) === true,
      canAssignRepresentative: capability(actions.canAssignRepresentative) === true,
      canDecideManualSettings: !inPlace && capability(actions.canDecideManualSettings) === true,
      canApproveRepresentatives: capability(actions.canApproveRepresentatives) === true,
      canFinalize: capability(actions.canFinalize) === true,
    },
  };
}

export function mapCompanyMergeCase(raw: unknown, companyId: number, caseId?: number): CompanyMergeCase {
  const value = object(raw);
  const { sourceCompanyId, verifiedCompanyId, sourceCompanyName, verifiedCompanyName, revision, reviewRequested } = value;
  const type = parseEnum(value.type, ["CROSS_COMPANY", "IN_PLACE_MEMBER_REVIEW"]);
  const status: CompanyMergeStatus = parseEnum(value.status, ["REVIEW_PENDING", "REJECTED", "APPEAL_SUBMITTED", "FINALIZED", "CLEANUP_PENDING", "CLEANUP_COMPLETED", "VERIFICATION_CANCELLED"]);
  if (!isMergeId(value.caseId) || (caseId !== undefined && caseId !== value.caseId) || !isMergeId(revision)
    || !isMergeId(sourceCompanyId) || !isMergeId(verifiedCompanyId)
    || (companyId !== sourceCompanyId && companyId !== verifiedCompanyId)
    || (sourceCompanyId === verifiedCompanyId) !== (type === "IN_PLACE_MEMBER_REVIEW")
    || typeof sourceCompanyName !== "string" || !sourceCompanyName.trim() || typeof verifiedCompanyName !== "string" || !verifiedCompanyName.trim()
    || typeof reviewRequested !== "boolean") invalid();

  const actions = object(value.actions);
  const proposal = readProposal(value.proposal);
  const proposalResponse = readProposalResponse(value.proposalResponse);
  const finalizedAt = optionalTime(value.finalizedAt);
  const finalizedMemberCount = value.finalizedMemberCount == null ? null : count(value.finalizedMemberCount);
  const reviewOpening = readOpening(value.reviewOpening);
  const rejectionOrigin = value.rejectionOrigin == null ? null : parseEnum(value.rejectionOrigin, ["SOURCE_PROPOSAL_DECLINED", "TARGET_REVIEW_REJECTED"]);
  const rejectedAt = optionalTime(value.rejectedAt);
  const appealDueAt = optionalTime(value.appealDueAt);
  const source = type === "CROSS_COMPANY" && companyId === sourceCompanyId;
  const rejectionReason = source && rejectionOrigin === "TARGET_REVIEW_REJECTED" && status !== "REVIEW_PENDING" && status !== "FINALIZED"
    ? optionalText(value.rejectionReason, companyMergeRejectionReasonLimit) : null;
  if ((proposalResponse && !proposal) || (status === "FINALIZED" && !finalizedAt)) invalid();
  // The source response uses null for reviewer capabilities, including for in-place cases.
  const review = companyId === verifiedCompanyId && status === "REVIEW_PENDING" && reviewOpening && capability(actions.canReview) !== null
    ? readReview(value, actions, type === "IN_PLACE_MEMBER_REVIEW") : null;
  return {
    caseId: value.caseId, type, status, revision, reviewRequested,
    source: { id: sourceCompanyId, name: sourceCompanyName }, verified: { id: verifiedCompanyId, name: verifiedCompanyName },
    requestMessage: optionalText(value.requestMessage, 1000), proposal, proposalResponse,
    decisionDueAt: optionalTime(value.decisionDueAt),
    finalizedAt, finalizedMemberCount,
    reviewOpening,
    rejectionOrigin, rejectionReason: rejectionReason?.trim() ? rejectionReason : null,
    rejectedAt, appealDueAt, appealSubmittedAt: optionalTime(value.appealSubmittedAt),
    actions: {
      canRequest: capability(actions.canRequest), canPropose: capability(actions.canPropose), canRespondToProposal: capability(actions.canRespondToProposal),
      canReject: source ? null : capability(actions.canReject), canAppeal: source ? capability(actions.canAppeal) : null,
    },
    ...(review ? { review } : {}),
  };
}

function reviewRequest(action: CompanyMergeReviewAction, expectedRevision: number) {
  if (action.kind === "settings") return { path: "manual-settings/decision", body: { expectedRevision, decision: action.decision } };
  if (action.kind === "representative-approval") return { path: "representative-approval", body: { expectedRevision } };
  const { selection, decision, draft } = action;
  const body = { expectedRevision, decision, draft };
  if (selection.kind === "single") return { path: `members/${selection.membershipId}/decision`, body };
  return {
    path: "members/decision",
    body: selection.kind === "position" ? { ...body, sourcePositionId: selection.sourcePositionId }
      : { ...body, sourceMembershipIds: selection.membershipIds },
  };
}

export function createCompanyMergeApi(http: HttpClient): CompanyMergeRepository {
  const path = (companyId: number) => `/api/v1/companies/${companyId}/merge-cases`;
  return {
    async getCurrentCompanyMergeCase(access, companyId, signal) {
      requireMergeIds(companyId);
      const value = await http.authorized<unknown>(access, `${path(companyId)}/current`, { signal, allowNoContent: true });
      return value === null ? null : mapCompanyMergeCase(value, companyId);
    },
    async getCompanyMergeCase(access, companyId, caseId, signal) {
      requireMergeIds(companyId, caseId);
      return mapCompanyMergeCase(await http.authorized(access, `${path(companyId)}/${caseId}`, { signal }), companyId, caseId);
    },
    async submitCompanyMerge(access, companyId, caseId, expectedRevision, raw, signal) {
      requireMergeIds(companyId, caseId, expectedRevision);
      const action = normalizeCompanyMergeAction(raw);
      const base = `${path(companyId)}/${caseId}`;
      if (action.kind === "finalize" || isCompanyMergeReviewAction(action)) {
        const request = action.kind === "finalize" ? { path: "finalization", body: { expectedRevision } } : reviewRequest(action, expectedRevision);
        return mapCompanyMergeCase(await http.authorized(access, `${base}/${request.path}`, {
          method: "POST", body: request.body, signal, retryUnauthorized: false,
        }), companyId, caseId);
      }
      if (action.kind === "reject") {
        return mapCompanyMergeCase(await http.authorized(access, `${base}/rejection`, {
          method: "POST", body: { expectedRevision, reason: action.reason }, signal, retryUnauthorized: false,
        }), companyId, caseId);
      }
      if (action.kind === "request" || action.kind === "propose") {
        return mapCompanyMergeCase(await http.authorized(access, `${base}/${action.kind === "request" ? "request" : "proposals"}`, {
          method: "POST", body: { expectedRevision, message: action.message }, signal, retryUnauthorized: false,
        }), companyId, caseId);
      }
      return mapCompanyMergeCase(await http.authorized(access, `${base}/proposal-responses`, {
        method: "POST", body: { expectedRevision, decision: action.kind === "accept" ? "ACCEPT" : "DECLINE", reason: action.kind === "decline" ? action.reason : null },
        signal, retryUnauthorized: false,
      }), companyId, caseId);
    },
  };
}
