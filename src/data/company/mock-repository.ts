import { ApiError } from "../shared/errors";
import { mockAccount, mockOperation, type MockRuntime } from "../mock/runtime";
import { isCount, isDate, isRecord } from "../mock/validation";
import type { AuthAccess } from "../shared/http";
import type { BusinessConnection, CompanyBasicProfile, CompanyOverview, CompanyRegistrationProposal, CompanyRepository, CompanySearchItem, DocumentUpload, InvitationContext, MyMembershipRequest, RegistrationResult, SignupCompanyProfile } from "./contracts";
import { signupCertificationTypes } from "./contracts";
import { documentVersionStatuses, type DocumentBoxVersion, type DocumentVersionStatus } from "./contracts";
import { documentBoxFixtures, mockDocumentVersion, type MockDocumentBox } from "./document-box-mock";
import { mapDocumentBoxVersions, validateDocumentBoxQuery, validateDocumentId } from "./document-box-api-mapper";
import { validateDocumentAccess } from "./document-detail-api";
import { syntheticDocumentBlob } from "./document-detail-mock";
import { mapDocumentDeletion } from "./document-deletion-api";
import type { DocumentDeletion } from "./contracts";
import { createMockTeamManagement } from "./team-management-mock";
import { createMockTeamInvitations } from "./team-invitation-mock";
import { createMockCompanyMerge, mockMergeCompanyId } from "./company-merge-mock";
import { createMockCompanyProfile } from "./company-profile-mock";
import { createMockCompanyProfilePhoto } from "./company-profile-photo-mock";

// Company metadata belongs to this source group, independently of bid metadata.
const industries = [{ code: "0001", name: "토목공사업" }, { code: "0036", name: "정보통신공사업" }];
const companies: CompanySearchItem[] = [
  { companyId: 7001, companyName: "가상 메이트 건설", businessNumber: "1234567890", baseAddress: "서울특별시 가상로 1", verificationStatus: "VERIFIED" },
  { companyId: 7002, companyName: "가상 메이트 정보통신", businessNumber: "2345678901", baseAddress: "부산광역시 가상로 2", verificationStatus: "UNVERIFIED" },
];
function profileSources(document: boolean) {
  const identitySource = document ? "BUSINESS_REGISTRATION_CERTIFICATE" as const : "NARA_COMPANY" as const;
  return { businessNumberSource: document ? "BUSINESS_REGISTRATION_CERTIFICATE" as const : "USER_INPUT" as const, representativeNameSource: identitySource, openingDateSource: identitySource, companyInformationSource: identitySource, companyInformationCheckedAt: null, telephoneNumberSource: null, primaryIndustrySource: "NARA_COMPANY" as const };
}
function signupProfile(number = companies[0].businessNumber, empty = false, document = false): SignupCompanyProfile {
  const observed = { source: "G2B_REPORT" as const, sourceSnapshotDate: "2025-12-31" };
  const unknown = { status: "UNKNOWN" as const, source: null, sourceSnapshotDate: null };
  return {
    businessNumber: number, ...profileSources(document), companyName: "가상 메이트 기업", representativeName: "가상 대표", openingDate: "2020-01-01", baseAddress: "서울특별시 가상로 1", detailAddress: null, telephoneNumber: null, primaryIndustry: industries[0],
    capability: { amountKrw: empty ? null : 500_000_000, assessmentYear: null, representativeLicenseStatus: empty ? "UNKNOWN" : "YES", ...(empty ? { source: null, sourceSnapshotDate: null } : observed) },
    certifications: { WOMEN_OWNED: empty ? { ...unknown } : { status: "YES", ...observed }, DISABLED_OWNED: empty ? { ...unknown } : { status: "NO", ...observed }, SOCIAL_ENTERPRISE: { ...unknown } },
  };
}
function basicProfile(companyId = 7001, verificationStatus: CompanyBasicProfile["verificationStatus"] = "VERIFIED", number = companies[0].businessNumber): CompanyBasicProfile {
  return { companyId, companyName: companies.find(item => item.companyId === companyId)?.companyName ?? "가상 메이트 기업", businessNumber: number, representativeName: "가상 대표", verificationStatus, address: { zipCode: "00000", baseAddress: "서울특별시 가상로 1", detailAddress: null }, telephoneNumber: null, establishedYear: 2020, primaryIndustries: structuredClone(industries) };
}
type Version = { versionId: string; versionNumber: number; status: string; uploaded: boolean; polls: number; retried: boolean; uploadHandle: string; expiresAt: number; size: number; contentType: string; proposalId: string | null; retryUntil?: number };
type CompanyState = { signupEvidenceVersion: 1; basicProfileVersion: 1; membershipVersion: 1; membershipRequests: Record<string, MyMembershipRequest>; nextMembershipRequestId: number; overview: CompanyOverview; connection: BusinessConnection | null; documents: Record<string, { documentId: string; activeVersion: string; versions: Record<string, Version>; box?: MockDocumentBox; deletion?: DocumentDeletion }>; proposals: Record<string, CompanyRegistrationProposal>; requests: Record<string, { signature: string; result: unknown }> };
const textOrNull = (value: unknown) => value === null || typeof value === "string";
const industryValid = (value: unknown) => value === null || (isRecord(value) && typeof value.code === "string" && typeof value.name === "string");
const basicIndustryValid = (value: unknown) => isRecord(value) && typeof value.code === "string" && value.code.trim().length > 0 && typeof value.name === "string" && value.name.trim().length > 0;
function basicIndustriesValid(value: unknown): boolean {
  return Array.isArray(value) && value.every(basicIndustryValid) && new Set(value.map(item => item.code)).size === value.length;
}
function migrateLegacyBasicProfile(value: Record<string, unknown>): boolean {
  if (!isRecord(value.overview)) return false;
  if (value.overview.status === "connected") {
    const profile = value.overview.profile;
    if (!isRecord(profile)) return false;
    if (!Object.hasOwn(profile, "primaryIndustries")) {
      if (!Object.hasOwn(profile, "primaryIndustry") || !(profile.primaryIndustry === null || basicIndustryValid(profile.primaryIndustry))) return false;
      profile.primaryIndustries = profile.primaryIndustry === null ? [] : [profile.primaryIndustry];
    }
    if (!basicIndustriesValid(profile.primaryIndustries)) return false;
    delete profile.primaryIndustry;
  }
  value.basicProfileVersion = 1;
  return true;
}
function searchItemValid(value: unknown): boolean {
  return isRecord(value) && isCount(value.companyId) && typeof value.companyName === "string" && typeof value.businessNumber === "string" && textOrNull(value.baseAddress) && ["LEGACY", "VERIFIED", "UNVERIFIED"].includes(String(value.verificationStatus));
}
function signupProfileValid(value: unknown): boolean {
  if (!isRecord(value) || typeof value.businessNumber !== "string" || !["companyName", "representativeName", "openingDate", "baseAddress", "detailAddress", "telephoneNumber"].every(key => textOrNull(value[key])) || !industryValid(value.primaryIndustry) || !isRecord(value.capability) || !isRecord(value.certifications)) return false;
  const c = value.capability;
  const certifications = value.certifications;
  return profileSourceValid(value.businessNumberSource) && value.businessNumberSource !== null &&
    ["representativeNameSource", "openingDateSource", "companyInformationSource", "telephoneNumberSource", "primaryIndustrySource"].every(key => profileSourceValid(value[key])) &&
    (value.companyInformationCheckedAt === null || isDate(value.companyInformationCheckedAt)) &&
    (c.amountKrw === null || (typeof c.amountKrw === "number" && Number.isFinite(c.amountKrw) && c.amountKrw >= 0)) &&
    (c.assessmentYear === null || (isCount(c.assessmentYear) && c.assessmentYear > 0 && c.assessmentYear <= 9999)) &&
    evidenceStatusValid(c.representativeLicenseStatus) && profileSourceValid(c.source) && snapshotDateValid(c.sourceSnapshotDate) &&
    Object.keys(certifications).length === signupCertificationTypes.length && signupCertificationTypes.every(type => {
      const item = certifications[type];
      return isRecord(item) && evidenceStatusValid(item.status) && profileSourceValid(item.source) && snapshotDateValid(item.sourceSnapshotDate);
    });
}
const evidenceStatusValid = (value: unknown) => value === "YES" || value === "NO" || value === "UNKNOWN";
const profileSourceValid = (value: unknown) => value === null || value === "USER_INPUT" || value === "BUSINESS_REGISTRATION_CERTIFICATE" || value === "NARA_COMPANY" || value === "G2B_REPORT";
const snapshotDateValid = (value: unknown) => value === null || (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && isDate(value) && new Date(value).toISOString().slice(0, 10) === value);

function migrateLegacyProfile(value: unknown, document: boolean): boolean {
  if (!isRecord(value) || "businessNumberSource" in value || !isRecord(value.capability) || !isRecord(value.certifications)) return false;
  const c = value.capability;
  if (Object.keys(c).length !== 3 || c.amountKrw !== 500_000_000 || !isCount(c.assessmentYear) || c.representativeLicenseStatus !== "ACTIVE" || Object.keys(value.certifications).length !== 0) return false;
  // The old fixture generated a year and ACTIVE without evidence. Keep the flow, discard those claims.
  Object.assign(value, profileSources(document));
  value.capability = { amountKrw: c.amountKrw, assessmentYear: null, representativeLicenseStatus: "UNKNOWN", source: null, sourceSnapshotDate: null };
  value.certifications = Object.fromEntries(signupCertificationTypes.map(type => [type, { status: "UNKNOWN", source: null, sourceSnapshotDate: null }]));
  return signupProfileValid(value);
}
function migrateLegacyState(value: Record<string, unknown>): boolean {
  if (!isRecord(value.proposals) || !isRecord(value.requests)) return false;
  if (value.connection !== null && (!isRecord(value.connection) || !migrateLegacyProfile(value.connection.companyProfile, false))) return false;
  for (const proposal of Object.values(value.proposals)) if (!isRecord(proposal) || !migrateLegacyProfile(proposal.companyProfile, true)) return false;
  for (const request of Object.values(value.requests)) {
    if (!isRecord(request) || !isRecord(request.result)) return false;
    if ("connectionId" in request.result && !migrateLegacyProfile(request.result.companyProfile, false)) return false;
  }
  value.signupEvidenceVersion = 1;
  return true;
}
function connectionValid(value: unknown): boolean {
  if (!isRecord(value) || typeof value.connectionId !== "string" || typeof value.businessNumber !== "string" || !["connectionStatus", "verificationStatus", "enrichmentStatus"].every(key => typeof value[key] === "string") || !signupProfileValid(value.companyProfile) || !isRecord(value.enrichmentRun)) return false;
  const run = value.enrichmentRun;
  return industryValid(value.primaryIndustry) && typeof run.runId === "string" && typeof run.status === "string" && isCount(run.totalSteps) && isCount(run.completedSteps) && run.completedSteps <= run.totalSteps;
}
function proposalValid(value: unknown): boolean {
  if (!isRecord(value) || !["proposalId", "documentId", "versionId", "businessNumber", "representativeName", "openingDate", "companyName", "baseAddress"].every(key => typeof value[key] === "string") || !isCount(value.revision) || !textOrNull(value.detailAddress) || !textOrNull(value.telephoneNumber) || !industryValid(value.primaryIndustry) || typeof value.primaryIndustrySelectionRequired !== "boolean" || !signupProfileValid(value.companyProfile)) return false;
  const conflict = value.conflict;
  const correction = value.businessNumberCorrection;
  return (conflict === null || (isRecord(conflict) && isCount(conflict.existingCompanyId) && typeof conflict.existingCompanyName === "string" && typeof conflict.decisionRequired === "boolean" && Array.isArray(conflict.allowedChoices) && conflict.allowedChoices.every(choice => ["REUSE_EXISTING", "CREATE_NEW_VERIFIED"].includes(String(choice))) && [null, "VERIFY_CURRENT_COMPANY", "PROPOSE_MERGE"].includes(conflict.reuseMode as null))) &&
    (correction === null || (isRecord(correction) && isCount(correction.currentCompanyId) && ["currentCompanyName", "currentBusinessNumber", "certificateBusinessNumber"].every(key => typeof correction[key] === "string") && typeof correction.decisionRequired === "boolean" && Array.isArray(correction.allowedChoices) && correction.allowedChoices.every(choice => choice === "CORRECT_CURRENT_UNVERIFIED")));
}
function requestResultValid(value: unknown): boolean {
  if (!isRecord(value)) return false;
  if ("connectionId" in value) return connectionValid(value);
  if ("documentId" in value) return typeof value.documentId === "string" && typeof value.versionId === "string" && isCount(value.versionNumber) && typeof value.uploadHandle === "string" && typeof value.status === "string" && isDate(value.sessionExpiresAt);
  if ("companyId" in value) return isCount(value.companyId) && isCount(value.membershipId) && typeof value.role === "string" && typeof value.verificationStatus === "string";
  return typeof value.status === "string";
}
const positiveInteger = (value: unknown): value is number => typeof value === "number" && Number.isSafeInteger(value) && value > 0;
function membershipRequestValid(value: unknown): value is MyMembershipRequest {
  if (!isRecord(value) || !positiveInteger(value.requestId) || !positiveInteger(value.version) || !searchItemValid(value.company) || !isDate(value.createdAt) || !isDate(value.updatedAt) || typeof value.requestedRepresentative !== "boolean" || !["requestedPositionName", "proposedPositionName", "rejectionReason"].every(key => textOrNull(value[key]))) return false;
  return ["PENDING", "APPROVED", "REJECTED", "CANCELED"].includes(String(value.status)) && (value.status === "PENDING" ? value.completedAt === null : isDate(value.completedAt));
}
function migrateMembershipState(value: Record<string, unknown>): boolean {
  if (!isRecord(value.overview)) return false;
  const request = value.overview.request;
  const history: Record<string, MyMembershipRequest> = {};
  if (["pending", "terminated", "approved-stale"].includes(String(value.overview.status))) {
    if (!isRecord(request) || ["version", "updatedAt", "completedAt"].some(key => Object.hasOwn(request, key))) return false;
    Object.assign(request, { version: 1, updatedAt: request.createdAt, completedAt: request.status === "PENDING" ? null : request.createdAt });
    if (!membershipRequestValid(request)) return false;
    history[request.requestId] = structuredClone(request);
  }
  Object.assign(value, { membershipVersion: 1, membershipRequests: history, nextMembershipRequestId: Math.max(8001, ...Object.values(history).map(item => item.requestId + 1)) });
  return true;
}
function valid(value: unknown): value is CompanyState {
  if (!isRecord(value) || value.signupEvidenceVersion !== 1 || value.basicProfileVersion !== 1 || value.membershipVersion !== 1 || !isRecord(value.membershipRequests) || !positiveInteger(value.nextMembershipRequestId) || !isRecord(value.overview) || !isRecord(value.documents) || !isRecord(value.proposals) || !isRecord(value.requests)) return false;
  if (!Object.entries(value.membershipRequests).every(([id, request]) => membershipRequestValid(request) && String(request.requestId) === id && request.requestId < (value.nextMembershipRequestId as number))) return false;
  const view = value.overview;
  if (view.status === "connected") {
    const p = view.profile; if (!isRecord(p) || !isCount(p.companyId) || typeof p.companyName !== "string" || typeof p.businessNumber !== "string" || !["LEGACY", "VERIFIED", "UNVERIFIED"].includes(String(p.verificationStatus)) || !textOrNull(p.representativeName) || !textOrNull(p.telephoneNumber) || !(p.establishedYear === null || isCount(p.establishedYear)) || !basicIndustriesValid(p.primaryIndustries) || !(p.address === null || (isRecord(p.address) && ["zipCode", "baseAddress", "detailAddress"].every(key => textOrNull((p.address as Record<string, unknown>)[key]))))) return false;
  } else if (["pending", "terminated", "approved-stale"].includes(String(view.status))) {
    const r = view.request; if (!membershipRequestValid(r) || JSON.stringify(value.membershipRequests[r.requestId]) !== JSON.stringify(r)) return false;
  } else if (view.status !== "empty") return false;
  if (value.connection !== null && !connectionValid(value.connection)) return false;
  const documents = value.documents; const proposals = value.proposals;
  return Object.entries(documents).every(([id, d]) => isRecord(d) && d.documentId === id && typeof d.activeVersion === "string" && isRecord(d.versions) && Object.hasOwn(d.versions, d.activeVersion) && Object.entries(d.versions).every(([versionId, v]) => {
    if (!isRecord(v) || v.versionId !== versionId || !["UPLOAD_PENDING", ...documentVersionStatuses].includes(String(v.status)) || typeof v.uploaded !== "boolean" || typeof v.retried !== "boolean" || typeof v.uploadHandle !== "string" || !isCount(v.versionNumber) || !isCount(v.polls) || typeof v.expiresAt !== "number" || !Number.isFinite(v.expiresAt) || !isCount(v.size) || typeof v.contentType !== "string" || !textOrNull(v.proposalId)
      || !(v.retryUntil === undefined || typeof v.retryUntil === "number" && Number.isFinite(v.retryUntil))) return false;
    const proposal = typeof v.proposalId === "string" ? proposals[v.proposalId] : null;
    return v.proposalId === null || (isRecord(proposal) && proposal.documentId === id && proposal.versionId === versionId);
  }) && validDocumentBox(d)) && Object.entries(proposals).every(([id, p]) => {
    if (!isRecord(p) || p.proposalId !== id || !proposalValid(p) || typeof p.documentId !== "string" || typeof p.versionId !== "string") return false;
    const doc = documents[p.documentId];
    return isRecord(doc) && isRecord(doc.versions) && Object.hasOwn(doc.versions, p.versionId);
  }) && Object.values(value.requests).every(r => isRecord(r) && typeof r.signature === "string" && requestResultValid(r.result));
}
function boxVersions(doc: CompanyState["documents"][string]): DocumentBoxVersion[] {
  if (!doc.box) return [];
  return Object.values(doc.box.versions).map(metadata => {
    const version = doc.versions[metadata.versionId];
    return { ...metadata, status: (version.status === "UPLOAD_PENDING" ? "UPLOAD_READY" : version.status) as DocumentVersionStatus, current: doc.box!.currentVersionId === version.versionId };
  }).sort((a, b) => b.versionNumber - a.versionNumber);
}
function validDocumentBox(doc: Record<string, unknown>): boolean {
  if (Object.hasOwn(doc, "deletion")) {
    try { mapDocumentDeletion(doc.deletion); } catch { return false; }
  }
  if (!Object.hasOwn(doc, "box")) return true;
  const box = doc.box;
  if (!isRecord(box) || !(box.companyId === null || positiveInteger(box.companyId)) || !isRecord(box.versions) || !isRecord(doc.versions)
    || !(box.currentVersionId === null || typeof box.currentVersionId === "string" && Object.hasOwn(doc.versions, box.currentVersionId))
    || Object.keys(box.versions).length !== Object.keys(doc.versions).length) return false;
  try {
    for (const [id, metadata] of Object.entries(box.versions)) {
      if (!Object.hasOwn(doc.versions, id) || !isRecord(metadata) || metadata.versionId !== id) return false;
      mapDocumentBoxVersions([metadata]);
    }
    return true;
  } catch { return false; }
}
type PendingInvitation = { context: InvitationContext; accountKey: string | null; status: "pending" | "accepted" | "declined" };
function validInvitation(value: unknown): value is PendingInvitation | null {
  if (value === null) return true;
  if (!isRecord(value) || !isRecord(value.context)) return false;
  const c = value.context;
  return isCount(c.invitationId) && isCount(c.companyId) && ["companyName", "companyBusinessNumber", "inviteeDisplayName"].every(key => typeof c[key] === "string") && typeof c.representative === "boolean" && (c.position === null || (isRecord(c.position) && isCount(c.position.positionId) && typeof c.position.name === "string")) && ["ADMIN", "AGENT", "VIEWER"].includes(String(c.role)) && (c.emailMatched === null || typeof c.emailMatched === "boolean") && typeof c.canAccept === "boolean" && isCount(c.version) && isDate(c.expiresAt) && (value.accountKey === null || typeof value.accountKey === "string") && ["pending", "accepted", "declined"].includes(String(value.status));
}
function fingerprint(value: unknown) { let hash = 2166136261; for (const char of JSON.stringify(value)) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619); return String(hash >>> 0); }

export function createMockCompanyRepository(runtime: MockRuntime): CompanyRepository {
  function initial(account: string): CompanyState {
    let overview: CompanyOverview = { status: "empty" }; const scenario = runtime.scenario("company");
    if (scenario === "connected" || scenario.startsWith("profile-") || scenario.startsWith("documents") || scenario.startsWith("team-")) overview = { status: "connected", profile: basicProfile() };
    const mergeCompany = mockMergeCompanyId(scenario, account);
    if (mergeCompany !== null) overview = { status: "connected", profile: basicProfile(mergeCompany, mergeCompany === 7002 ? "UNVERIFIED" : "VERIFIED") };
    if (["pending", "rejected", "canceled", "approved-stale"].includes(scenario)) {
      const createdAt = new Date(runtime.now()).toISOString();
      const request: MyMembershipRequest = { requestId: 8001, version: 1, company: companies[0], requestedRepresentative: false, requestedPositionName: "담당자", proposedPositionName: null, status: scenario === "pending" ? "PENDING" : scenario === "rejected" ? "REJECTED" : scenario === "canceled" ? "CANCELED" : "APPROVED", rejectionReason: scenario === "rejected" ? "가상 거절 사유" : null, createdAt, updatedAt: createdAt, completedAt: scenario === "pending" ? null : createdAt };
      overview = { status: scenario === "pending" ? "pending" : scenario === "approved-stale" ? "approved-stale" : "terminated", request };
    }
    const membershipRequests = "request" in overview ? { [overview.request.requestId]: structuredClone(overview.request) } : {};
    const documents: CompanyState["documents"] = {};
    if (["documents", "documents-denied", "documents-version-error"].includes(scenario)) {
      for (const fixture of documentBoxFixtures(runtime.now())) {
        documents[fixture.documentId] = { documentId: fixture.documentId, activeVersion: fixture.displayedVersionId, box: fixture.box,
          versions: Object.fromEntries(Object.values(fixture.box.versions).map(version => [version.versionId, { versionId: version.versionId, versionNumber: version.versionNumber, status: version.status, uploaded: true, polls: 0, retried: false, uploadHandle: "synthetic-unused", expiresAt: runtime.now(), size: 1, contentType: "application/pdf", proposalId: null }])) };
      }
    }
    return { signupEvidenceVersion: 1, basicProfileVersion: 1, membershipVersion: 1, membershipRequests, nextMembershipRequestId: "request" in overview ? overview.request.requestId + 1 : 8001, overview, connection: null, documents, proposals: {}, requests: {} };
  }
  const read = (account: string) => {
    let migrated = false;
    const state = runtime.store.read<CompanyState>(account, "company", () => initial(account), (value): value is CompanyState => {
      if (isRecord(value)) {
        if (!Object.hasOwn(value, "signupEvidenceVersion")) {
          if (!migrateLegacyState(value)) return false;
          migrated = true;
        }
        if (!Object.hasOwn(value, "basicProfileVersion")) {
          if (!migrateLegacyBasicProfile(value)) return false;
          migrated = true;
        }
        if (!Object.hasOwn(value, "membershipVersion")) {
          if (!migrateMembershipState(value)) return false;
          migrated = true;
        }
      }
      return valid(value);
    });
    if (migrated) runtime.store.write(account, "company", state);
    return state;
  };
  const write = (account: string, state: CompanyState) => runtime.store.write(account, "company", state);
  function idempotent<T>(state: CompanyState, key: string, payload: unknown, create: () => T): T {
    const signature = fingerprint(payload); const previous = state.requests[key];
    if (previous) { if (signature !== previous.signature) throw new ApiError(409, "IDEMPOTENCY_CONFLICT", "같은 요청 키의 내용이 변경됐습니다."); return previous.result as T; }
    const result = create(); state.requests[key] = { signature, result }; return result;
  }
  const invite = () => runtime.store.read<PendingInvitation | null>("anonymous", "company-invitation", () => null, validInvitation);
  function checkedInvitation(account: string, version?: number) {
    const pending = invite();
    if (!pending || pending.status !== "pending") throw new ApiError(404, "INVITATION_NOT_FOUND", "유효한 가상 초대가 없습니다.");
    if (Date.parse(pending.context.expiresAt) <= runtime.now()) throw new ApiError(410, "INVITATION_EXPIRED", "초대가 만료됐습니다.");
    if (version !== undefined && version !== pending.context.version) throw new ApiError(409, "VERSION_CONFLICT", "초대 상태가 변경됐습니다. 다시 확인해 주세요.");
    pending.accountKey ??= account;
    pending.context.emailMatched = pending.accountKey === account; pending.context.canAccept = pending.context.emailMatched;
    runtime.store.write("anonymous", "company-invitation", pending); return pending;
  }
  function document(state: CompanyState, documentId: string, versionId?: string) {
    const doc = state.documents[documentId]; const version = doc?.versions[versionId ?? doc.activeVersion];
    if (!doc || doc.deletion || !version) throw new ApiError(404, "DOCUMENT_NOT_FOUND", "증명서를 찾지 못했습니다.");
    if (doc.activeVersion !== version.versionId) throw new ApiError(409, "VERSION_CONFLICT", "새 증명서 버전이 있습니다. 다시 확인해 주세요.");
    return { doc, version };
  }
  function uploadResult(documentId: string, version: Version): DocumentUpload {
    return { documentId, versionId: version.versionId, versionNumber: version.versionNumber, status: version.status, uploadHandle: version.uploadHandle, sessionExpiresAt: new Date(version.expiresAt).toISOString() };
  }
  async function createUpload(access: AuthAccess, file: File, key: string, documentId?: string, replacesVersionId?: string, signal?: AbortSignal) {
    const account = await mockAccount(runtime, access, "company", signal);
    const digest = documentId ? Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", await file.arrayBuffer()))) : null;
    signal?.throwIfAborted();
    if (account !== access.getAccountKey()) throw new ApiError(401, "ACCOUNT_CHANGED", "로그인 계정이 변경됐어요.");
    const state = read(account);
    if (documentId && state.documents[documentId]?.deletion) throw new ApiError(404, "DOCUMENT_NOT_FOUND", "서류를 찾지 못했어요.");
    const attached = documentId ? state.documents[documentId]?.box?.companyId != null : false;
    if (attached) {
      const doc = state.documents[documentId!];
      if (runtime.scenario("company") === "documents-denied" || state.overview.status !== "connected" || state.overview.profile.companyId !== doc.box!.companyId) throw new ApiError(404, "DOCUMENT_NOT_FOUND", "서류를 관리할 수 없어요.");
      const existing = state.requests[key]?.result as DocumentUpload | undefined;
      if (existing && (doc.activeVersion !== existing.versionId || doc.versions[existing.versionId]?.status !== "UPLOAD_READY")) throw new ApiError(409, "IDEMPOTENCY_CONFLICT", "업로드 요청의 상태가 변경됐어요.");
    }
    const result = idempotent(state, key, { operation: "upload", documentId, replacesVersionId, size: file.size, type: file.type, ...(documentId ? { name: file.name, digest } : { modified: file.lastModified }) }, () => {
      if (file.size < 1 || file.size > 10 * 1024 * 1024 || !["application/pdf", "image/jpeg", "image/png"].includes(file.type)) throw new ApiError(400, "FILE_INVALID", "업로드 파일 형식과 크기를 확인해 주세요.");
      const id = documentId ?? crypto.randomUUID();
      const existing = state.documents[id];
      if (attached && existing.box!.currentVersionId !== replacesVersionId) throw new ApiError(409, "VERSION_CONFLICT", "현재 문서가 변경됐어요.");
      if (attached && existing.activeVersion !== replacesVersionId) {
        const candidate = existing.versions[existing.activeVersion];
        const terminal = ["OCR_FAILED", "REUPLOAD_REQUIRED", "VERIFICATION_REJECTED"].includes(candidate.status)
          || candidate.status === "VERIFICATION_FAILED" && (candidate.retryUntil ?? candidate.expiresAt + 24 * 3_600_000) <= runtime.now()
          || candidate.status === "UPLOAD_READY" && candidate.expiresAt <= runtime.now();
        if (!terminal) throw new ApiError(409, "VERSION_CONFLICT", "진행 중인 교체 후보가 있어요.");
      }
      const previous = documentId ? attached ? existing.versions[replacesVersionId!] : document(state, documentId, replacesVersionId).version : null;
      if (previous && !state.documents[id].box?.currentVersionId) previous.status = "REPLACED";
      const version: Version = { versionId: crypto.randomUUID(), versionNumber: Math.max(0, ...Object.values(existing?.versions ?? {}).map(v => v.versionNumber)) + 1, status: attached ? "UPLOAD_READY" : "UPLOAD_PENDING", uploaded: false, polls: 0, retried: false, uploadHandle: crypto.randomUUID(), expiresAt: runtime.now() + 30 * 60_000, size: file.size, contentType: file.type, proposalId: null };
      const doc = state.documents[id] ?? { documentId: id, activeVersion: version.versionId, versions: {}, box: { companyId: null, currentVersionId: null, versions: {} } }; doc.activeVersion = version.versionId; doc.versions[version.versionId] = version;
      if (doc.box) doc.box.versions[version.versionId] = mockDocumentVersion(version.versionId, version.versionNumber, "UPLOAD_READY", runtime.now());
      state.documents[id] = doc;
      return uploadResult(id, version);
    });
    if (attached && Date.parse(result.sessionExpiresAt) <= runtime.now()) throw new ApiError(410, "UPLOAD_SESSION_EXPIRED", "업로드 세션이 만료됐어요.");
    write(account, state); return result;
  }
  function register(state: CompanyState, verified: boolean, businessNumber: string): RegistrationResult {
    const profile = basicProfile(7101, verified ? "VERIFIED" : "UNVERIFIED", businessNumber); state.overview = { status: "connected", profile };
    return { companyId: profile.companyId, membershipId: 9101, role: "ADMIN", verificationStatus: profile.verificationStatus };
  }
  const { referencePositionName, ...team } = createMockTeamManagement(runtime, account => { const view = read(account).overview; return view.status === "connected" ? view.profile.companyId : null; }, account => { const state = read(account); state.overview = { status: "empty" }; write(account, state); });
  return {
    ...team, ...createMockTeamInvitations(runtime, { ...team, referencePositionName }), ...createMockCompanyMerge(runtime, team), ...createMockCompanyProfile(runtime, team), ...createMockCompanyProfilePhoto(runtime, team),
    async getDocumentBoxContext(access, signal) {
      const account = await mockAccount(runtime, access, "company", signal);
      const view = read(account).overview;
      return { companyId: view.status === "connected" ? view.profile.companyId : null };
    },
    async listCompanyDocuments(access, companyId, page = 0, size = 20, signal) {
      validateDocumentBoxQuery(companyId, page, size);
      const account = await mockAccount(runtime, access, "company", signal);
      const state = read(account);
      if (runtime.scenario("company") === "documents-denied" || state.overview.status !== "connected" || state.overview.profile.companyId !== companyId) throw new ApiError(403, "DOCUMENT_FORBIDDEN", "회사 서류를 관리할 권한이 없어요.");
      const content = Object.values(state.documents).filter(doc => !doc.deletion && doc.box?.companyId === companyId).map(doc => {
        const version = boxVersions(doc).find(item => item.versionId === doc.activeVersion)!;
        const { validFrom: _from, validUntil: _until, ...item } = version;
        void _from; void _until;
        return { ...item, documentId: doc.documentId, documentType: "BUSINESS_REGISTRATION" };
      }).sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt) || b.documentId.localeCompare(a.documentId));
      return { content: content.slice(page * size, (page + 1) * size), page, size, totalElements: content.length, totalPages: Math.ceil(content.length / size) };
    },
    async getCompanyDocumentVersions(access, documentId, signal) {
      validateDocumentId(documentId);
      const account = await mockAccount(runtime, access, "company", signal);
      const state = read(account); const doc = state.documents[documentId];
      if (!doc?.box || doc.deletion || doc.box.companyId !== null && (state.overview.status !== "connected" || doc.box.companyId !== state.overview.profile.companyId)) throw new ApiError(404, "DOCUMENT_NOT_FOUND", "서류를 찾지 못했어요.");
      if (runtime.scenario("company") === "documents-version-error" && documentId.endsWith("000000000001")) throw new ApiError(503, "DOCUMENT_UNAVAILABLE", "서류 상태를 확인하지 못했어요.");
      return boxVersions(doc);
    },
    async getCompanyDocumentHistory(access, documentId, signal) {
      validateDocumentId(documentId);
      const account = await mockAccount(runtime, access, "company", signal);
      const state = read(account); const doc = state.documents[documentId];
      if (!doc?.box || doc.deletion || doc.box.companyId !== null && (state.overview.status !== "connected" || doc.box.companyId !== state.overview.profile.companyId)) throw new ApiError(404, "DOCUMENT_NOT_FOUND", "서류를 찾지 못했어요.");
      if (runtime.scenario("company") === "documents-version-error" && documentId.endsWith("000000000001")) throw new ApiError(503, "DOCUMENT_UNAVAILABLE", "서류 상태를 확인하지 못했어요.");
      return boxVersions(doc).map(version => {
        const contentType = documentId.endsWith("000000000012") ? "image/png" : "application/pdf";
        return { ...version, contentType, sizeBytes: syntheticDocumentBlob(version.versionNumber, contentType).size,
          pageCount: contentType === "application/pdf" ? 1 : null, uploaderDisplayName: version.versionNumber === 1 ? null : "가상 업로더" };
      });
    },
    async readCompanyDocumentOriginal(access, documentId, versionId, purpose, signal) {
      validateDocumentAccess(documentId, versionId, purpose);
      const account = await mockAccount(runtime, access, "company", signal);
      const state = read(account); const doc = state.documents[documentId];
      if (!doc?.box || doc.deletion || doc.box.companyId !== null && (state.overview.status !== "connected" || doc.box.companyId !== state.overview.profile.companyId)
        || runtime.scenario("company") === "documents-denied") throw new ApiError(404, "DOCUMENT_NOT_FOUND", "서류를 찾지 못했거나 원본을 볼 권한이 없어요.");
      const version = boxVersions(doc).find(item => item.versionId === versionId);
      if (!version) throw new ApiError(404, "DOCUMENT_NOT_FOUND", "선택한 버전을 찾지 못했어요.");
      if (!["OCR_SUCCEEDED", "VERIFICATION_PENDING", "VERIFICATION_FAILED", "COMPANY_CONFIRMATION_REQUIRED", "VERIFIED", "REPLACED"].includes(version.status)) throw new ApiError(409, "VERSION_CONFLICT", "지금은 이 버전의 원본을 확인할 수 없어요.");
      return { blob: syntheticDocumentBlob(version.versionNumber, documentId.endsWith("000000000012") ? "image/png" : "application/pdf"), expiresAt: new Date(runtime.now() + 120_000).toISOString() };
    },
    async deleteCompanyDocument(access, documentId, signal) {
      validateDocumentId(documentId);
      const account = await mockAccount(runtime, access, "company", signal);
      const state = read(account); const doc = state.documents[documentId];
      if (!doc || runtime.scenario("company") === "documents-denied" || doc.box?.companyId != null
        && (state.overview.status !== "connected" || doc.box.companyId !== state.overview.profile.companyId)) {
        throw new ApiError(404, "DOCUMENT_NOT_FOUND", "서류를 찾지 못했거나 관리할 권한이 없어요.");
      }
      doc.deletion ??= { deletedAt: new Date(runtime.now()).toISOString(), purgeAt: new Date(runtime.now() + 30 * 86_400_000).toISOString() };
      write(account, state);
      return { ...doc.deletion };
    },
    async searchCompanies(access, query, page = 0) {
      await mockAccount(runtime, access, "company"); const filtered = companies.filter(item => item.companyName.includes(query) || item.businessNumber.includes(query));
      return { content: structuredClone(filtered.slice(page * 10, (page + 1) * 10)), page, size: 10, totalElements: filtered.length, totalPages: Math.ceil(filtered.length / 10) };
    },
    async getMembershipContext(access, companyId) {
      const account = await mockAccount(runtime, access, "company"); const company = companies.find(item => item.companyId === companyId);
      if (!company) throw new ApiError(404, "COMPANY_NOT_FOUND", "회사를 찾지 못했습니다.");
      const overview = read(account).overview;
      return { accountName: "가상 사용자", googleVerifiedEmail: `demo${account}@example.test`, company: structuredClone(company), positions: [{ positionId: 1, name: "담당자" }], availability: overview.status === "connected" ? "ACTIVE_MEMBERSHIP_EXISTS" : overview.status === "pending" ? "PENDING_REQUEST_EXISTS" : "AVAILABLE" };
    },
    async requestMembership(access, body) {
      const account = await mockAccount(runtime, access, "company"); const state = read(account); const company = companies.find(item => item.companyId === body.companyId);
      if (!company) throw new ApiError(404, "COMPANY_NOT_FOUND", "회사를 찾지 못했습니다.");
      if (state.overview.status === "connected" || state.overview.status === "pending") throw new ApiError(409, "MEMBERSHIP_EXISTS", "이미 연결되었거나 신청 대기 중입니다.");
      const createdAt = new Date(runtime.now()).toISOString();
      const request: MyMembershipRequest = { requestId: state.nextMembershipRequestId++, version: 1, company: structuredClone(company), requestedRepresentative: body.representative, requestedPositionName: body.positionId ? "담당자" : null, proposedPositionName: body.proposedPositionName, status: "PENDING", rejectionReason: null, createdAt, updatedAt: createdAt, completedAt: null };
      state.membershipRequests[request.requestId] = structuredClone(request);
      state.overview = { status: "pending", request }; write(account, state); return { requestId: request.requestId, status: request.status, company: request.company };
    },
    async cancelMembershipRequest(access, requestId, expectedVersion) {
      if (!positiveInteger(requestId) || !positiveInteger(expectedVersion)) throw new ApiError(400, "MEMBERSHIP_INPUT_INVALID", "취소할 신청 정보를 다시 확인해 주세요.");
      const account = await mockAccount(runtime, access, "company"); const state = read(account);
      const request = state.membershipRequests[requestId];
      if (!request) throw new ApiError(404, "CR001", "소속 신청을 찾지 못했어요.");
      if (request.version !== expectedVersion) throw new ApiError(409, "CR004", "소속 신청이 변경됐어요. 최신 상태를 확인해 주세요.");
      if (request.status !== "PENDING" || state.overview.status !== "pending" || state.overview.request.requestId !== requestId || !Number.isSafeInteger(request.version + 1)) throw new ApiError(409, "CR003", "이미 처리된 소속 신청이에요. 최신 상태를 확인해 주세요.");
      const completedAt = new Date(runtime.now()).toISOString();
      const canceled: MyMembershipRequest = { ...request, status: "CANCELED", version: request.version + 1, updatedAt: completedAt, completedAt };
      state.membershipRequests[requestId] = structuredClone(canceled);
      state.overview = { status: "terminated", request: canceled }; write(account, state);
      return { request: structuredClone(canceled) };
    },
    async previewInvitation(token) {
      await mockOperation(runtime, "company");
      if (!["mock-invite", "mock-invite-account-2"].includes(token)) throw new ApiError(400, "INVITATION_INVALID", "가상 초대 링크를 확인해 주세요.");
      const expired = runtime.scenario("company") === "invite-expired";
      const context: InvitationContext = { invitationId: 8101, companyId: 7001, companyName: companies[0].companyName, companyBusinessNumber: companies[0].businessNumber, inviteeDisplayName: "가상 초대 사용자", representative: false, position: { positionId: 1, name: "담당자" }, role: "AGENT", version: 1, expiresAt: new Date(runtime.now() + (expired ? -1 : 24 * 3600_000)).toISOString(), emailMatched: null, canAccept: false };
      runtime.store.write("anonymous", "company-invitation", { context, accountKey: token.endsWith("account-2") || runtime.scenario("company") === "invite-mismatch" ? "2" : null, status: "pending" });
      if (expired) throw new ApiError(410, "INVITATION_EXPIRED", "초대가 만료됐습니다."); return context;
    },
    async resumeInvitation(access) {
      const account = await mockAccount(runtime, access, "company");
      access.assertRequestScope?.();
      return checkedInvitation(account).context;
    },
    async acceptInvitation(access, expectedVersion) {
      const account = await mockAccount(runtime, access, "company");
      access.assertRequestScope?.();
      const pending = checkedInvitation(account, expectedVersion);
      if (!pending.context.emailMatched) throw new ApiError(403, "INVITATION_ACCOUNT_MISMATCH", "초대 받은 가상 계정으로 로그인해 주세요.");
      const state = read(account); state.overview = { status: "connected", profile: basicProfile(pending.context.companyId) }; write(account, state);
      pending.status = "accepted"; pending.context.version += 1; runtime.store.write("anonymous", "company-invitation", pending);
      return { companyId: pending.context.companyId, membershipId: 9101 };
    },
    async declineInvitation(access, expectedVersion) {
      const account = await mockAccount(runtime, access, "company");
      access.assertRequestScope?.();
      const pending = checkedInvitation(account, expectedVersion);
      if (!pending.context.emailMatched) throw new ApiError(403, "INVITATION_ACCOUNT_MISMATCH", "초대 받은 가상 계정으로 로그인해 주세요.");
      pending.status = "declined"; pending.context.version += 1; pending.context.canAccept = false; runtime.store.write("anonymous", "company-invitation", pending); return pending.context;
    },
    async createBusinessConnection(access, number, key) {
      const account = await mockAccount(runtime, access, "company"); const state = read(account);
      const connection = idempotent(state, key, { operation: "connection", number }, () => {
        if (!/^\d{10}$/.test(number)) throw new ApiError(400, "BUSINESS_NUMBER_INVALID", "사업자번호 10자리를 확인해 주세요.");
        return { connectionId: crypto.randomUUID(), businessNumber: number, connectionStatus: "ACTIVE", verificationStatus: "UNVERIFIED", enrichmentStatus: "PROCESSING", primaryIndustry: { industryId: 1, ...industries[0] }, companyProfile: signupProfile(number, runtime.scenario("company") === "evidence-empty"), enrichmentRun: { runId: crypto.randomUUID(), status: "PROCESSING", totalSteps: 3, completedSteps: 0 } };
      }); state.connection = connection; write(account, state); return connection;
    },
    async getBusinessConnection(access) {
      const account = await mockAccount(runtime, access, "company"); const state = read(account); const connection = state.connection;
      if (!connection) throw new ApiError(404, "BUSINESS_CONNECTION_NOT_FOUND", "연결된 사업자번호가 없습니다.");
      connection.enrichmentRun.completedSteps = Math.min(3, connection.enrichmentRun.completedSteps + 1);
      if (connection.enrichmentRun.completedSteps === 3) { connection.enrichmentRun.status = "COMPLETED"; connection.enrichmentStatus = "COMPLETED"; }
      write(account, state); return connection;
    },
    async clearBusinessConnection(access) { const account = await mockAccount(runtime, access, "company"); const state = read(account); state.connection = null; write(account, state); },
    async createUnverifiedCompany(access, body, key) {
      const account = await mockAccount(runtime, access, "company"); const state = read(account);
      const result = idempotent(state, key, { operation: "register-business", ...body }, () => {
        if (!state.connection || state.connection.connectionId !== body.connectionId || state.connection.enrichmentRun.status !== "COMPLETED") throw new ApiError(409, "CONNECTION_INVALID", "사업자번호 조회를 완료해 주세요.");
        return register(state, false, state.connection.businessNumber);
      }); write(account, state); return result;
    },
    createDocumentUpload: (access, file, key) => createUpload(access, file, key),
    createDocumentVersion: (access, documentId, versionId, file, key, signal) => createUpload(access, file, key, documentId, versionId, signal),
    async uploadDocumentFile(access, uploadHandle, file, signal) {
      const account = await mockAccount(runtime, access, "company", signal); const state = read(account);
      const doc = Object.values(state.documents).find(doc => doc.versions[doc.activeVersion].uploadHandle === uploadHandle); const version = doc?.versions[doc.activeVersion];
      if (doc?.deletion) throw new ApiError(404, "DOCUMENT_NOT_FOUND", "서류를 찾지 못했어요.");
      if (!version) throw new ApiError(400, "UPLOAD_HANDLE_INVALID", "업로드 세션을 다시 시작해 주세요.");
      if (version.expiresAt <= runtime.now()) throw new ApiError(410, "UPLOAD_EXPIRED", "업로드 세션이 만료됐습니다.");
      if (version.size !== file.size || version.contentType !== file.type) throw new ApiError(400, "FILE_MISMATCH", "업로드 파일이 변경됐습니다.");
      version.uploaded = true; write(account, state);
    },
    async completeDocumentUpload(access, documentId, versionId, signal) {
      const account = await mockAccount(runtime, access, "company", signal); const state = read(account); const { version } = document(state, documentId, versionId);
      if (!version.uploaded) throw new ApiError(409, "UPLOAD_INCOMPLETE", "파일 업로드를 먼저 완료해 주세요.");
      if (["UPLOAD_PENDING", "UPLOAD_READY"].includes(version.status)) version.status = "OCR_PROCESSING"; write(account, state); return { status: version.status };
    },
    async getDocumentReuploadStatus(access, documentId, signal) {
      validateDocumentId(documentId);
      const account = await mockAccount(runtime, access, "company", signal); const state = read(account);
      const { doc, version } = document(state, documentId);
      if (!doc.box || doc.box.companyId === null || state.overview.status !== "connected" || doc.box.companyId !== state.overview.profile.companyId || runtime.scenario("company") === "documents-denied") throw new ApiError(404, "DOCUMENT_NOT_FOUND", "서류를 관리할 수 없어요.");
      if (["OCR_PROCESSING", "VERIFICATION_PENDING"].includes(version.status)) {
        version.polls++;
        if (version.polls >= 2) {
          if (runtime.scenario("company") === "processing-failed" && !version.retried) { version.status = "OCR_FAILED"; version.retryUntil = runtime.now() + 24 * 3_600_000; }
          else {
            const previous = doc.box.currentVersionId;
            if (previous && previous !== version.versionId) doc.versions[previous].status = "REPLACED";
            version.status = "VERIFIED"; doc.box.currentVersionId = version.versionId;
            doc.box.versions[version.versionId].modifiedAt = new Date(runtime.now()).toISOString();
          }
        } else version.status = "VERIFICATION_PENDING";
      }
      const retryExpiresAt = ["OCR_FAILED", "VERIFICATION_FAILED"].includes(version.status) ? new Date(version.retryUntil ?? version.expiresAt + 24 * 3_600_000).toISOString() : null;
      write(account, state);
      return { documentId, versionId: version.versionId, status: version.status as DocumentVersionStatus, current: doc.box.currentVersionId === version.versionId,
        canRetry: retryExpiresAt !== null && Date.parse(retryExpiresAt) > runtime.now(), retryExpiresAt };
    },
    async getDocumentProcessing(access, documentId) {
      const account = await mockAccount(runtime, access, "company"); const state = read(account); const { version } = document(state, documentId);
      if (version.status === "OCR_PROCESSING") {
        version.polls += 1;
        if (version.polls >= 2) {
          if (runtime.scenario("company") === "processing-failed" && !version.retried) version.status = "OCR_FAILED";
          else {
            version.status = "COMPANY_CONFIRMATION_REQUIRED"; version.proposalId = crypto.randomUUID(); const profile = signupProfile(undefined, runtime.scenario("company") === "evidence-empty", true);
            state.proposals[version.proposalId] = { proposalId: version.proposalId, revision: 1, documentId, versionId: version.versionId, businessNumber: profile.businessNumber, representativeName: profile.representativeName!, openingDate: profile.openingDate!, companyName: profile.companyName!, baseAddress: profile.baseAddress!, detailAddress: null, telephoneNumber: null, primaryIndustry: profile.primaryIndustry, primaryIndustrySelectionRequired: false, companyProfile: profile,
              conflict: runtime.scenario("company") === "conflict" ? { existingCompanyId: 7001, existingCompanyName: companies[0].companyName, decisionRequired: true, allowedChoices: ["REUSE_EXISTING", "CREATE_NEW_VERIFIED"], reuseMode: "PROPOSE_MERGE" } : null, businessNumberCorrection: null };
          }
        }
      }
      write(account, state); return { documentId, versionId: version.versionId, status: version.status, failureCode: version.status === "OCR_FAILED" ? "MOCK_OCR_FAILED" : null, canRetry: version.status === "OCR_FAILED", proposalId: version.proposalId, extractedFields: version.proposalId ? { businessNumber: "1234567890", companyName: "가상 메이트 기업", representativeName: "가상 대표", openingDate: "2020-01-01", businessAddress: "서울특별시 가상로 1" } : null };
    },
    async retryDocumentProcessing(access, documentId, versionId, kind, key, signal) {
      const account = await mockAccount(runtime, access, "company", signal); const state = read(account);
      if (state.documents[documentId]?.deletion) throw new ApiError(404, "DOCUMENT_NOT_FOUND", "서류를 찾지 못했어요.");
      const result = idempotent(state, key, { operation: "retry", documentId, versionId, kind }, () => {
        const { doc, version } = document(state, documentId, versionId);
        if (doc.box?.companyId != null && (runtime.scenario("company") === "documents-denied" || state.overview.status !== "connected" || state.overview.profile.companyId !== doc.box.companyId || (version.retryUntil ?? version.expiresAt + 24 * 3_600_000) <= runtime.now() || (kind === "ocr" ? version.status !== "OCR_FAILED" : version.status !== "VERIFICATION_FAILED"))) throw new ApiError(409, "RETRY_UNAVAILABLE", "현재 처리 상태는 재시도할 수 없습니다.");
        if (!version.status.endsWith("FAILED")) throw new ApiError(409, "RETRY_UNAVAILABLE", "현재 처리 상태는 재시도할 수 없습니다.");
        version.retried = true; version.polls = 0; version.status = "OCR_PROCESSING"; return { status: version.status };
      }); write(account, state); return result;
    },
    async getRegistrationProposal(access, id) {
      const account = await mockAccount(runtime, access, "company"); const state = read(account); const proposal = state.proposals[id];
      if (!proposal) throw new ApiError(404, "PROPOSAL_NOT_FOUND", "회사 등록 제안을 찾지 못했습니다."); document(state, proposal.documentId, proposal.versionId); return proposal;
    },
    async getIndustries(keyword) { await mockOperation(runtime, "company"); return structuredClone(industries.filter(item => item.name.includes(keyword) || item.code.includes(keyword))); },
    async createVerifiedCompany(access, body, key) {
      const account = await mockAccount(runtime, access, "company"); const state = read(account);
      if (state.documents[body.documentId]?.deletion) throw new ApiError(404, "DOCUMENT_NOT_FOUND", "서류를 찾지 못했어요.");
      const result = idempotent(state, key, { operation: "register-document", ...body }, () => {
        const proposal = state.proposals[body.proposalId]; const { version } = document(state, body.documentId, body.versionId);
        if (!proposal || proposal.documentId !== body.documentId || proposal.versionId !== body.versionId || proposal.revision !== body.revision || version.status !== "COMPANY_CONFIRMATION_REQUIRED") throw new ApiError(409, "VERSION_CONFLICT", "회사 등록 정보가 변경됐습니다.");
        if (!industries.some(item => item.code === body.primaryIndustryCode) || (proposal.conflict?.decisionRequired && !body.conflictChoice)) throw new ApiError(400, "REGISTRATION_INVALID", "업종과 기존 회사 처리 방법을 확인해 주세요.");
        version.status = "VERIFIED"; proposal.revision += 1;
        const result = register(state, true, proposal.businessNumber);
        const box = state.documents[body.documentId].box;
        if (box && body.conflictChoice !== "REUSE_EXISTING") { box.companyId = result.companyId; box.currentVersionId = body.versionId; }
        if (state.overview.status === "connected") { state.overview.profile.telephoneNumber = body.telephoneNumber; }
        return body.conflictChoice === "REUSE_EXISTING" ? { ...result, conflict: { caseId: 1, type: "MERGE", status: "PENDING" } } : result;
      }); write(account, state); return result;
    },
    async getMyCompanyOverview(access, signal) {
      const account = await mockAccount(runtime, access, "company", signal);
      if (runtime.scenario("company") === "denied") throw new ApiError(403, "COMPANY_FORBIDDEN", "회사 정보를 볼 권한이 없습니다.");
      return read(account).overview;
    },
  };
}
