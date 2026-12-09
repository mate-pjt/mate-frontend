import { ApiError } from "../shared/errors";
import type { CompanyMergeCase, CompanyMergeMember, CompanyMergeMemberAction, CompanyMergeMemberDraft, CompanyMergeMemberSelection, CompanyMergeReview } from "./company-merge-contracts";
import type { CompanyPermissionCatalog } from "./team-contracts";
import type { TeamPosition } from "./team-management-contracts";
import { sameTeamPermissions } from "./team-permissions";

export type CompanyMergeReviewOptions = { catalog: CompanyPermissionCatalog; positions: TeamPosition[] };

export function companyMergeSelectedMembers(members: CompanyMergeMember[], selection: CompanyMergeMemberSelection) {
  if (selection.kind === "position") return members.filter(row => row.sourcePositionId === selection.sourcePositionId);
  const ids = selection.kind === "single" ? [selection.membershipId] : selection.membershipIds;
  const idSet = new Set(ids);
  const selected = members.filter(row => idSet.has(row.membershipId));
  return selected.length === ids.length ? selected : [];
}

export function defaultCompanyMergeDraft(member: CompanyMergeMember): CompanyMergeMemberDraft | null {
  return member.sourcePositionType === "REPRESENTATIVE" ? null : {
    representative: false, targetPositionId: null, targetPositionName: member.sourcePositionName,
    permissionPreset: "VIEWER", extraPermissionCodes: [],
  };
}

export function companyMergeRepresentativeCandidates(members: CompanyMergeMember[], type: CompanyMergeCase["type"]) {
  return members.filter(member => member.decision === "APPROVED" && member.draft?.representative
    && (type === "CROSS_COMPANY" || member.sourcePositionType !== "REPRESENTATIVE"));
}

function invalidMembers(): never {
  throw new ApiError(400, "MERGE_REVIEW_INVALID", "선택한 팀원 모두의 직급과 권한을 확인해 주세요.");
}

function forbiddenGrant(): never {
  throw new ApiError(403, "MERGE_GRANT_FORBIDDEN", "현재 권한으로 선택한 직급이나 권한을 부여할 수 없어요.");
}

export function planCompanyMergeMemberDecision(review: CompanyMergeReview, action: CompanyMergeMemberAction,
  permissions: string[], options?: CompanyMergeReviewOptions) {
  const members = companyMergeSelectedMembers(review.members, action.selection);
  if (!members.length) invalidMembers();
  if (action.decision === "REJECT") return members.map(member => ({ ...member, decision: "REJECTED" as const, draft: null }));
  if (!options) invalidMembers();

  const { catalog, positions } = options;
  const canEdit = review.capabilities.canEditPosition && permissions.includes("COMPANY_MEMBER_PROFILE_EDIT");
  const canManage = review.capabilities.canManagePermissions && permissions.includes("COMPANY_MEMBER_PERMISSION_MANAGE");
  const viewer = catalog.presets.find(preset => preset.role === "VIEWER")!.permissionCodes;
  const known = new Set(catalog.categories.flatMap(category => category.permissions.map(permission => permission.code)));

  return members.map(member => {
    const draft = action.draft ?? member.draft;
    if (!draft) invalidMembers();
    const preset = catalog.presets.find(item => item.role === draft.permissionPreset);
    if (!preset || draft.extraPermissionCodes.some(code => !known.has(code) || preset.permissionCodes.includes(code))) invalidMembers();
    const grant = [...preset.permissionCodes, ...draft.extraPermissionCodes];
    if (grant.some(code => !permissions.includes(code))) forbiddenGrant();

    if (draft.representative) {
      if (!review.capabilities.canAssignRepresentative || ![...known].every(code => permissions.includes(code))) forbiddenGrant();
    } else {
      const name = draft.targetPositionId === null ? draft.targetPositionName
        : positions.find(position => position.id === draft.targetPositionId && position.type === "CUSTOM")?.name;
      if (!name) invalidMembers();
      if ((member.sourcePositionType === "REPRESENTATIVE" || name !== member.sourcePositionName) && !canEdit) forbiddenGrant();
      if (!sameTeamPermissions(grant, viewer) && !canManage) forbiddenGrant();
    }
    return { ...member, decision: "APPROVED" as const, draft };
  });
}
