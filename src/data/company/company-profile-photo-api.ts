import { ApiError } from "../shared/errors";
import type { AuthAccess, HttpClient } from "../shared/http";
import { mapCompanyBasicProfile } from "./api-mapper";
import {
  companyProfilePhotoMaxBytes,
  type CompanyProfilePhotoChange,
  type CompanyProfilePhotoConfirmation,
  type CompanyProfilePhotoRepository,
} from "./company-profile-photo-contracts";
import { validateCompanyProfilePhoto, validateCompanyProfilePhotoUpload } from "./company-profile-photo-input";

const record = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value);
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const loopback = ["localhost", "127.0.0.1", "[::1]"];
const transfer = { credentials: "omit", redirect: "error", referrerPolicy: "no-referrer", cache: "no-store" } as const;
const unavailable = () => new ApiError(0, "COMPANY_PHOTO_READ_FAILED", "회사 사진을 불러오지 못했어요.");
const uploadFailed = () => new ApiError(0, "COMPANY_PHOTO_TRANSFER_FAILED", "사진 파일을 전송하지 못했어요. 다시 시도해 주세요.");
const expired = () => new ApiError(0, "COMPANY_PHOTO_TRANSFER_EXPIRED", "업로드 시간이 지났어요. 다시 시도해 주세요.");
const invalidTicket = () => new ApiError(0, "COMPANY_PHOTO_TICKET_INVALID", "사진 업로드 정보를 확인하지 못했어요. 다시 시도해 주세요.");
const uncertain = () => new ApiError(0, "COMPANY_PHOTO_CONFIRMATION_UNKNOWN", "사진이 바뀌었는지 확인하지 못했어요. 현재 사진을 먼저 확인해 주세요.");

function companyPath(companyId: number) {
  if (!Number.isSafeInteger(companyId) || companyId <= 0) throw new ApiError(400, "COMPANY_PHOTO_INPUT_INVALID", "대상 회사를 다시 확인해 주세요.");
  return "/api/v1/companies/" + companyId;
}

function scopedRequest(access: AuthAccess, signal?: AbortSignal) {
  const account = access.getAccountKey();
  if (!account) throw new ApiError(401, "SESSION_INVALID", "로그인이 필요해요.");
  const check = () => {
    signal?.throwIfAborted();
    access.assertRequestScope?.();
    if (account !== access.getAccountKey()) throw new ApiError(401, "ACCOUNT_CHANGED", "현재 로그인 상태를 다시 확인해 주세요.");
  };
  check();
  return { account, check, access: { ...access, assertRequestScope: check } };
}

function storageUrl(value: unknown, baseUrl: string): string | null {
  if (typeof value !== "string" || value.trim() !== value) return null;
  try {
    const url = new URL(value);
    const development = url.protocol === "http:" && loopback.includes(url.hostname) && loopback.includes(new URL(baseUrl).hostname);
    return (url.protocol === "https:" || development) && !url.username && !url.password && !url.hash ? value : null;
  } catch {
    return null;
  }
}

function photoUrl(value: unknown, companyId: number, baseUrl: string) {
  if (!record(value) || value.companyId !== companyId) throw unavailable();
  // Older basic profiles do not provide the optional photo field.
  if (value.profilePhotoUrl === null || !Object.hasOwn(value, "profilePhotoUrl")) return null;
  const url = storageUrl(value.profilePhotoUrl, baseUrl);
  if (!url) throw unavailable();
  return url;
}

function ticket(value: unknown, baseUrl: string, contentType: string, checksum: string) {
  if (!record(value) || typeof value.uploadId !== "string" || !uuid.test(value.uploadId)
    || !record(value.upload) || value.upload.method !== "PUT" || !record(value.upload.headers)
    || typeof value.upload.expiresAt !== "string" || !/^\d{4}-\d{2}-\d{2}T/.test(value.upload.expiresAt)) throw invalidTicket();
  const url = storageUrl(value.upload.url, baseUrl);
  const expiresAt = Date.parse(value.upload.expiresAt);
  if (!url || !Number.isFinite(expiresAt)) throw invalidTicket();

  const headers = new Headers();
  for (const [key, header] of Object.entries(value.upload.headers)) {
    const name = key.toLowerCase();
    if (typeof header !== "string" || !["content-type", "x-amz-checksum-sha256", "x-amz-server-side-encryption"].includes(name)
      || headers.has(name) || header !== header.trim()) throw invalidTicket();
    try { headers.set(name, header); } catch { throw invalidTicket(); }
  }
  if (headers.get("content-type") !== contentType || headers.get("x-amz-checksum-sha256") !== checksum
    || (headers.has("x-amz-server-side-encryption") && headers.get("x-amz-server-side-encryption") !== "AES256")) throw invalidTicket();
  return { uploadId: value.uploadId, url, expiresAt, headers };
}

export function createCompanyProfilePhotoApi(http: HttpClient, now: () => number = Date.now): CompanyProfilePhotoRepository {
  const pending = new WeakMap<CompanyProfilePhotoConfirmation, { account: string; companyId: number; uploadId: string }>();

  async function readImage(url: string, scope: ReturnType<typeof scopedRequest>, signal?: AbortSignal) {
    scope.check();
    try {
      const response = await http.fetch(url, { ...transfer, signal });
      const length = response.headers.get("content-length");
      if (!response.ok || (length !== null && Number(length) > companyProfilePhotoMaxBytes)) throw unavailable();
      const image = await response.blob();
      await validateCompanyProfilePhoto(image);
      scope.check();
      return image;
    } catch {
      scope.check();
      throw unavailable();
    }
  }

  async function confirm(companyId: number, uploadId: string, scope: ReturnType<typeof scopedRequest>, signal?: AbortSignal): Promise<CompanyProfilePhotoChange> {
    scope.check();
    let value: unknown;
    try {
      value = await http.authorized<unknown>(scope.access, companyPath(companyId) + "/profile-photo", {
        method: "PUT", retryUnauthorized: false, body: { uploadId }, signal,
      });
    } catch (error) {
      scope.check();
      if (error instanceof ApiError && error.status === 503 && error.code === "COMPANY_DOCUMENT_STORAGE_UNAVAILABLE") {
        const confirmation = { kind: "company-profile-photo-confirmation" } as const;
        pending.set(confirmation, { account: scope.account, companyId, uploadId });
        return { status: "retry-confirmation", confirmation };
      }
      if (error instanceof ApiError && [400, 401, 403, 404, 413, 415, 422].includes(error.status)) throw error;
      if (error instanceof ApiError && error.status === 409 && error.code === "AC003") throw error;
      throw uncertain();
    }
    scope.check();
    let url: string | null;
    try {
      if (!record(value) || !Object.hasOwn(value, "profilePhotoUrl") || mapCompanyBasicProfile(value).companyId !== companyId) throw uncertain();
      url = photoUrl(value, companyId, http.baseUrl);
    } catch { throw uncertain(); }

    // A valid change receipt is still a success if the new image cannot be read.
    try {
      return { status: "saved", image: url ? await readImage(url, scope, signal) : null };
    } catch {
      scope.check();
      return { status: "saved", image: null };
    }
  }

  return {
    async getCompanyProfilePhoto(access, companyId, signal) {
      const scope = scopedRequest(access, signal);
      const value = await http.authorized<unknown>(scope.access, companyPath(companyId), { signal });
      scope.check();
      const url = photoUrl(value, companyId, http.baseUrl);
      return url ? readImage(url, scope, signal) : null;
    },
    async replaceCompanyProfilePhoto(access, companyId, file, signal) {
      const path = companyPath(companyId);
      const scope = scopedRequest(access, signal);
      const contentType = await validateCompanyProfilePhotoUpload(file);
      scope.check();
      const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", await file.arrayBuffer()));
      scope.check();
      const sha256 = Array.from(digest, byte => byte.toString(16).padStart(2, "0")).join("");
      const checksum = btoa(String.fromCharCode(...digest));
      const raw = await http.authorized<unknown>(scope.access, path + "/profile-photo/upload-sessions", {
        method: "POST", retryUnauthorized: false, body: { contentType, sizeBytes: file.size, sha256 }, signal,
      });
      scope.check();
      const upload = ticket(raw, http.baseUrl, contentType, checksum);
      if (now() >= upload.expiresAt) throw expired();
      let response: Response;
      try {
        response = await http.fetch(upload.url, { ...transfer, body: file, method: "PUT", headers: upload.headers, signal });
      } catch {
        scope.check();
        throw uploadFailed();
      }
      scope.check();
      if (!response.ok) throw now() >= upload.expiresAt ? expired() : uploadFailed();
      return confirm(companyId, upload.uploadId, scope, signal);
    },
    async confirmCompanyProfilePhoto(access, companyId, confirmation, signal) {
      const scope = scopedRequest(access, signal);
      const entry = pending.get(confirmation);
      if (!entry || entry.account !== scope.account || entry.companyId !== companyId) throw uncertain();
      pending.delete(confirmation);
      return confirm(companyId, entry.uploadId, scope, signal);
    },
  };
}
