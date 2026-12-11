import type { AuthAccess } from "../shared/http";
import type { TeamRole } from "./team-contracts";

export type CompanyMergeAction =
  | { kind: "request" | "propose"; message: string | null }
  | { kind: "accept" }
  | { kind: "decline"; reason: string }
  | { kind: "reject"; reason: string }
  | { kind: "finalize" }
  | CompanyMergeReviewAction;

export type CompanyMergeMemberDraft = {
  representative: boolean;
  targetPositionId: number | null;
  targetPositionName: string | null;
  permissionPreset: TeamRole;
  extraPermissionCodes: string[];
};

export type CompanyMergeMemberSelection =
  | { kind: "single"; membershipId: number }
  | { kind: "selected"; membershipIds: number[] }
  | { kind: "position"; sourcePositionId: number };

export type CompanyMergeMemberAction = {
  kind: "members";
  selection: CompanyMergeMemberSelection;
} & ({ decision: "APPROVE"; draft: CompanyMergeMemberDraft | null } | { decision: "REJECT"; draft: null });

export type CompanyMergeSettingsDecision = "TRANSFER" | "SKIP";

export type CompanyMergeReviewAction = CompanyMergeMemberAction
  | { kind: "settings"; decision: CompanyMergeSettingsDecision }
  | { kind: "representative-approval" };

export type CompanyMergeMember = {
  membershipId: number;
  displayName: string;
  sourcePositionId: number;
  sourcePositionName: string;
  sourcePositionType: "CUSTOM" | "REPRESENTATIVE";
  decision: "PENDING" | "APPROVED" | "REJECTED";
  draft: CompanyMergeMemberDraft | null;
};

export type CompanyMergeReview = {
  members: CompanyMergeMember[];
  settings: {
    userConfirmedIndustryCount: number;
    manualCapabilityCount: number;
    manualCertificationCount: number;
    hasBidNoticePreference: boolean;
  } | null;
  settingsDecision: "PENDING" | CompanyMergeSettingsDecision | "NOT_APPLICABLE";
  representativeApproval: "NOT_REQUIRED" | "REQUIRED" | "APPROVED";
  capabilities: {
    canReview: boolean;
    canEditPosition: boolean;
    canManagePermissions: boolean;
    canAssignRepresentative: boolean;
    canDecideManualSettings: boolean;
    canApproveRepresentatives: boolean;
    canFinalize: boolean;
  };
};

export type CompanyMergeStatus = "REVIEW_PENDING" | "REJECTED" | "APPEAL_SUBMITTED" | "FINALIZED"
  | "CLEANUP_PENDING" | "CLEANUP_COMPLETED" | "VERIFICATION_CANCELLED";

export type CompanyMergeOpening = "SOURCE_REQUEST" | "SOURCE_ACCEPTED" | "TARGET_PROPOSAL_TIMEOUT"
  | "IN_PLACE_REGISTRATION" | "ADMIN_REVIEW_REQUIRED";

export type CompanyMergeCase = {
  caseId: number;
  type: "CROSS_COMPANY" | "IN_PLACE_MEMBER_REVIEW";
  status: CompanyMergeStatus;
  source: { id: number; name: string };
  verified: { id: number; name: string };
  revision: number;
  reviewRequested: boolean;
  requestMessage: string | null;
  proposal: { message: string | null; proposedAt: string; responseDueAt: string } | null;
  proposalResponse: { decision: "ACCEPT" | "DECLINE"; respondedAt: string; reason: string | null } | null;
  reviewOpening: { origin: CompanyMergeOpening; openedAt: string } | null;
  decisionDueAt: string | null;
  rejectionOrigin: "SOURCE_PROPOSAL_DECLINED" | "TARGET_REVIEW_REJECTED" | null;
  rejectionReason: string | null;
  rejectedAt: string | null;
  appealDueAt: string | null;
  appealSubmittedAt: string | null;
  finalizedAt: string | null;
  finalizedMemberCount: number | null;
  actions: {
    canRequest: boolean | null;
    canPropose: boolean | null;
    canRespondToProposal: boolean | null;
    canReject: boolean | null;
    canAppeal: boolean | null;
  };
  review?: CompanyMergeReview;
};

export interface CompanyMergeRepository {
  getCurrentCompanyMergeCase(access: AuthAccess, companyId: number, signal?: AbortSignal): Promise<CompanyMergeCase | null>;
  getCompanyMergeCase(access: AuthAccess, companyId: number, caseId: number, signal?: AbortSignal): Promise<CompanyMergeCase>;
  submitCompanyMerge(access: AuthAccess, companyId: number, caseId: number, expectedRevision: number, action: CompanyMergeAction, signal?: AbortSignal): Promise<CompanyMergeCase>;
}
