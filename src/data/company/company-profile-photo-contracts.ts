import type { AuthAccess } from "../shared/http";

export const companyProfilePhotoMaxBytes = 5 * 1024 * 1024;

export type CompanyProfilePhotoConfirmation = { readonly kind: "company-profile-photo-confirmation" };

export type CompanyProfilePhotoChange =
  | { status: "saved"; image: Blob | null }
  | { status: "retry-confirmation"; confirmation: CompanyProfilePhotoConfirmation };

export interface CompanyProfilePhotoRepository {
  getCompanyProfilePhoto(access: AuthAccess, companyId: number, signal?: AbortSignal): Promise<Blob | null>;
  replaceCompanyProfilePhoto(access: AuthAccess, companyId: number, file: File, signal?: AbortSignal): Promise<CompanyProfilePhotoChange>;
  confirmCompanyProfilePhoto(access: AuthAccess, companyId: number, confirmation: CompanyProfilePhotoConfirmation, signal?: AbortSignal): Promise<CompanyProfilePhotoChange>;
}
