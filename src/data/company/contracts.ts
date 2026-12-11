import type { CompanyTeamRepository } from "./team-contracts";
import type { CompanyTeamManagementRepository } from "./team-management-contracts";
import type { CompanyTeamInvitationRepository } from "./team-invitation-contracts";
import type { CompanyTeamMembershipRequestRepository } from "./team-membership-request-contracts";
import type { CompanyMergeRepository } from "./company-merge-contracts";
import type { CompanyProfileRepository } from "./company-profile-contracts";
import type { CompanyProfilePhotoRepository } from "./company-profile-photo-contracts";
export { companyProfilePhotoMaxBytes } from "./company-profile-photo-contracts";
export type * from "./company-profile-photo-contracts";
export type * from "./company-profile-contracts";
export type * from "./company-merge-contracts";
export { canSubmitCompanyMerge, companyMergeRejectionReasonLimit, isCompanyMergeReviewAction, normalizeCompanyMergeAction } from "./company-merge-input";
export { companyMergeRepresentativeCandidates, companyMergeSelectedMembers, defaultCompanyMergeDraft, planCompanyMergeMemberDecision } from "./company-merge-review";
export type { CompanyMergeReviewOptions } from "./company-merge-review";
export type * from "./team-membership-request-contracts";
export { membershipRejectionReason, normalizeMembershipApproval } from "./team-membership-request-input";
export type * from "./team-invitation-contracts";
export { normalizeTeamInvitation } from "./team-invitation-input";
export type * from "./team-management-contracts";
export { normalizeTeamPositionName } from "./team-position-input";
export { classifyTeamChange, sameTeamPermissions, teamRequiredPermissions, teamRoleFromPermissions } from "./team-permissions";
export type { CompanyPermissionCatalog, CurrentCompanyPermissions, TeamCapabilities, TeamMemberCapabilities, TeamRole, CompanyTeamMember, CompanyTeamPage, CompanyTeamRepository } from "./team-contracts";

export type CompanySearchItem = {
  companyId: number;
  companyName: string;
  businessNumber: string;
  baseAddress: string | null;
  verificationStatus: "LEGACY" | "UNVERIFIED" | "VERIFIED";
};

export type CompanySearchPage = {
  content: CompanySearchItem[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

export type MembershipApplicationContext = {
  accountName: string | null;
  googleVerifiedEmail: string | null;
  company: CompanySearchItem;
  positions: Array<{ positionId: number; name: string }>;
  availability:
    | "AVAILABLE"
    | "GOOGLE_VERIFIED_EMAIL_REQUIRED"
    | "ACTIVE_MEMBERSHIP_EXISTS"
    | "PENDING_REQUEST_EXISTS"
    | "PENDING_INVITATION_EXISTS";
};

export type MembershipRequest = {
  requestId: number;
  status: "PENDING" | "CANCELED" | "APPROVED" | "REJECTED";
  company: CompanySearchItem;
};

export type InvitationContext = {
  invitationId: number;
  companyId: number;
  companyName: string;
  companyBusinessNumber: string;
  inviteeDisplayName: string;
  representative: boolean;
  position: { positionId: number; name: string } | null;
  role: "ADMIN" | "AGENT" | "VIEWER";
  version: number;
  expiresAt: string;
  emailMatched: boolean | null;
  canAccept: boolean;
};

export type CompanyEvidenceStatus = "YES" | "NO" | "UNKNOWN";
export type SignupCompanyProfileSource = "USER_INPUT" | "BUSINESS_REGISTRATION_CERTIFICATE" | "NARA_COMPANY" | "G2B_REPORT";
export const signupCertificationTypes = ["WOMEN_OWNED", "DISABLED_OWNED", "SOCIAL_ENTERPRISE"] as const;
export type SignupCompanyCertification = {
  status: CompanyEvidenceStatus;
  source: SignupCompanyProfileSource | null;
  sourceSnapshotDate: string | null;
};

export type SignupCompanyProfile = {
  businessNumber: string;
  businessNumberSource: SignupCompanyProfileSource;
  companyName: string | null;
  representativeName: string | null;
  representativeNameSource: SignupCompanyProfileSource | null;
  openingDate: string | null;
  openingDateSource: SignupCompanyProfileSource | null;
  baseAddress: string | null;
  detailAddress: string | null;
  telephoneNumber: string | null;
  companyInformationSource: SignupCompanyProfileSource | null;
  companyInformationCheckedAt: string | null;
  telephoneNumberSource: SignupCompanyProfileSource | null;
  primaryIndustry: { code: string; name: string } | null;
  primaryIndustrySource: SignupCompanyProfileSource | null;
  capability: {
    amountKrw: number | null;
    assessmentYear: number | null;
    representativeLicenseStatus: CompanyEvidenceStatus;
    source: SignupCompanyProfileSource | null;
    sourceSnapshotDate: string | null;
  };
  certifications: Record<typeof signupCertificationTypes[number], SignupCompanyCertification>;
};

export type BusinessConnection = {
  connectionId: string;
  businessNumber: string;
  connectionStatus: string;
  verificationStatus: string;
  enrichmentStatus: string;
  primaryIndustry: { industryId: number; code: string; name: string } | null;
  companyProfile: SignupCompanyProfile;
  enrichmentRun: {
    runId: string;
    status: string;
    totalSteps: number;
    completedSteps: number;
  };
};

export type DocumentUpload = {
  documentId: string;
  versionId: string;
  versionNumber: number;
  status: string;
  uploadHandle: string;
  sessionExpiresAt: string;
};

export type DocumentProcessing = {
  documentId: string;
  versionId: string;
  status: string;
  failureCode: string | null;
  canRetry: boolean;
  proposalId: string | null;
  extractedFields: { businessNumber: string; companyName: string; representativeName: string; openingDate: string; businessAddress: string } | null;
};

export const documentVersionStatuses = [
  "UPLOAD_READY", "OCR_PENDING", "OCR_PROCESSING", "OCR_RETRY_WAIT", "OCR_FAILED", "REUPLOAD_REQUIRED",
  "OCR_SUCCEEDED", "VERIFICATION_PENDING", "VERIFICATION_FAILED", "VERIFICATION_REJECTED",
  "COMPANY_CONFIRMATION_REQUIRED", "VERIFIED", "REPLACED", "DELETED", "PURGED",
] as const;
export type DocumentVersionStatus = typeof documentVersionStatuses[number];
export type DocumentReuploadStatus = {
  documentId: string;
  versionId: string;
  status: DocumentVersionStatus;
  current: boolean;
  canRetry: boolean;
  retryExpiresAt: string | null;
};
export type DocumentBoxVersion = {
  versionId: string;
  versionNumber: number;
  filename: string;
  uploadedAt: string;
  modifiedAt: string;
  status: DocumentVersionStatus;
  current: boolean;
  validFrom: string | null;
  validUntil: string | null;
};
export type DocumentBoxItem = Omit<DocumentBoxVersion, "validFrom" | "validUntil"> & {
  documentId: string;
  documentType: string;
};
export type DocumentBoxPage = {
  content: DocumentBoxItem[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

export type DocumentHistoryVersion = DocumentBoxVersion & {
  contentType: string;
  sizeBytes: number;
  pageCount: number | null;
  uploaderDisplayName: string | null;
};
export type DocumentAccessPurpose = "PREVIEW" | "DOWNLOAD";
export type DocumentOriginal = { blob: Blob; expiresAt: string };

export type CompanyRegistrationProposal = {
  proposalId: string;
  revision: number;
  documentId: string;
  versionId: string;
  businessNumber: string;
  representativeName: string;
  openingDate: string;
  companyName: string;
  baseAddress: string;
  detailAddress: string | null;
  telephoneNumber: string | null;
  primaryIndustry: { code: string; name: string } | null;
  primaryIndustrySelectionRequired: boolean;
  companyProfile: SignupCompanyProfile;
  conflict: {
    existingCompanyId: number;
    existingCompanyName: string;
    decisionRequired: boolean;
    allowedChoices: Array<"REUSE_EXISTING" | "CREATE_NEW_VERIFIED">;
    reuseMode: "VERIFY_CURRENT_COMPANY" | "PROPOSE_MERGE" | null;
  } | null;
  businessNumberCorrection: {
    currentCompanyId: number;
    currentCompanyName: string;
    currentBusinessNumber: string;
    certificateBusinessNumber: string;
    decisionRequired: boolean;
    allowedChoices: Array<"CORRECT_CURRENT_UNVERIFIED">;
  } | null;
};

export type RegistrationResult = {
  companyId: number;
  membershipId: number;
  sessionWarning?: string;
  role: string;
  verificationStatus: string;
  registrationMode?: string;
  conflict?: { caseId: number; type: string; status: string } | null;
};

export type BidAmountRange =
  | "BELOW_100_MILLION"
  | "FROM_100_MILLION_TO_500_MILLION"
  | "FROM_500_MILLION_TO_1_BILLION"
  | "FROM_1_BILLION_TO_5_BILLION"
  | "AT_LEAST_5_BILLION"
  | "ANY";

export type MyMembershipRequest = {
  requestId: number;
  version: number;
  company: {
    companyId: number;
    companyName: string;
    businessNumber: string;
    baseAddress: string | null;
    verificationStatus: "LEGACY" | "UNVERIFIED" | "VERIFIED";
  };
  requestedRepresentative: boolean;
  requestedPositionName: string | null;
  proposedPositionName: string | null;
  status: "PENDING" | "CANCELED" | "APPROVED" | "REJECTED";
  rejectionReason: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
};

export type MembershipCancellationResult = { request: MyMembershipRequest; sessionWarning?: string };

export type DocumentDeletion = { deletedAt: string; purgeAt: string };

export type CompanyBasicProfile = {
  companyId: number;
  companyName: string;
  businessNumber: string;
  representativeName: string | null;
  verificationStatus: "LEGACY" | "UNVERIFIED" | "VERIFIED";
  address: {
    zipCode: string | null;
    baseAddress: string | null;
    detailAddress: string | null;
  } | null;
  telephoneNumber: string | null;
  establishedYear: number | null;
  primaryIndustries: Array<{ code: string; name: string }>;
};

import type { AuthAccess } from "../shared/http";
export type CompanyOverview =
  | { status: "empty" }
  | { status: "pending" | "terminated" | "approved-stale"; request: MyMembershipRequest }
  | { status: "connected"; profile: CompanyBasicProfile };

export interface CompanyDirectoryRepository {
  searchCompanies(access: AuthAccess, query: string, page?: number): Promise<CompanySearchPage>;
  getIndustries(keyword: string): Promise<Array<{ code: string; name: string }>>;
  getMyCompanyOverview(access: AuthAccess, signal?: AbortSignal): Promise<CompanyOverview>;
}

export interface CompanyOnboardingRepository {
  getMembershipContext(access: AuthAccess, companyId: number): Promise<MembershipApplicationContext>;
  requestMembership(access: AuthAccess, body: { companyId: number; representative: boolean; positionId: number | null; proposedPositionName: string | null; message: string | null }): Promise<MembershipRequest>;
  cancelMembershipRequest(access: AuthAccess, requestId: number, expectedVersion: number): Promise<MembershipCancellationResult>;
  previewInvitation(token: string): Promise<InvitationContext>;
  resumeInvitation(access: AuthAccess): Promise<InvitationContext>;
  acceptInvitation(access: AuthAccess, expectedVersion: number): Promise<{ companyId: number; membershipId: number; sessionWarning?: string }>;
  declineInvitation(access: AuthAccess, expectedVersion: number): Promise<InvitationContext>;
  createBusinessConnection(access: AuthAccess, businessNumber: string, idempotencyKey: string): Promise<BusinessConnection>;
  getBusinessConnection(access: AuthAccess): Promise<BusinessConnection>;
  clearBusinessConnection(access: AuthAccess): Promise<void>;
  createUnverifiedCompany(access: AuthAccess, body: { connectionId: string; preferredBidNoticeAmountRange: BidAmountRange | null; representative: boolean; positionName: string | null }, idempotencyKey: string): Promise<RegistrationResult>;
}

export interface CompanyDocumentRepository {
  getDocumentBoxContext(access: AuthAccess, signal?: AbortSignal): Promise<{ companyId: number | null }>;
  listCompanyDocuments(access: AuthAccess, companyId: number, page?: number, size?: number, signal?: AbortSignal): Promise<DocumentBoxPage>;
  getCompanyDocumentVersions(access: AuthAccess, documentId: string, signal?: AbortSignal): Promise<DocumentBoxVersion[]>;
  getCompanyDocumentHistory(access: AuthAccess, documentId: string, signal?: AbortSignal): Promise<DocumentHistoryVersion[]>;
  readCompanyDocumentOriginal(access: AuthAccess, documentId: string, versionId: string, purpose: DocumentAccessPurpose, signal?: AbortSignal): Promise<DocumentOriginal>;
  deleteCompanyDocument(access: AuthAccess, documentId: string, signal?: AbortSignal): Promise<DocumentDeletion>;
  createDocumentUpload(access: AuthAccess, file: File, idempotencyKey: string): Promise<DocumentUpload>;
  createDocumentVersion(access: AuthAccess, documentId: string, replacesVersionId: string, file: File, idempotencyKey: string, signal?: AbortSignal): Promise<DocumentUpload>;
  retryDocumentProcessing(access: AuthAccess, documentId: string, versionId: string, kind: "ocr" | "verification", idempotencyKey: string, signal?: AbortSignal): Promise<{ status: string }>;
  uploadDocumentFile(access: AuthAccess, uploadHandle: string, file: File, signal?: AbortSignal): Promise<void>;
  completeDocumentUpload(access: AuthAccess, documentId: string, versionId: string, signal?: AbortSignal): Promise<{ status: string }>;
  getDocumentReuploadStatus(access: AuthAccess, documentId: string, signal?: AbortSignal): Promise<DocumentReuploadStatus>;
  getDocumentProcessing(access: AuthAccess, documentId: string): Promise<DocumentProcessing>;
  getRegistrationProposal(access: AuthAccess, proposalId: string): Promise<CompanyRegistrationProposal>;
  createVerifiedCompany(access: AuthAccess, body: {
    proposalId: string;
    documentId: string;
    versionId: string;
    revision: number;
    telephoneNumber: string | null;
    primaryIndustryCode: string;
    preferredBidNoticeAmountRange: BidAmountRange | null;
    representative: boolean;
    positionName: string | null;
    conflictChoice: "REUSE_EXISTING" | "CREATE_NEW_VERIFIED" | null;
    businessNumberCorrectionChoice: "CORRECT_CURRENT_UNVERIFIED" | null;
  }, idempotencyKey: string): Promise<RegistrationResult>;
}

export type CompanyRepository = CompanyDirectoryRepository & CompanyOnboardingRepository & CompanyDocumentRepository & CompanyTeamRepository & CompanyTeamManagementRepository & CompanyTeamInvitationRepository & CompanyTeamMembershipRequestRepository & CompanyMergeRepository & CompanyProfileRepository & CompanyProfilePhotoRepository;
