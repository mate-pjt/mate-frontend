import { ApiError } from "../shared/errors";
import { mockAccount, type MockRuntime } from "../mock/runtime";
import type { AuthAccess } from "../shared/http";
import type { CompanyProfilePhotoRepository } from "./company-profile-photo-contracts";
import { validateCompanyProfilePhotoUpload } from "./company-profile-photo-input";
import type { CompanyTeamRepository } from "./team-contracts";

// Fixed synthetic PNG. Neither the chosen file nor an upload URL is persisted.
function syntheticPhoto() {
  const png = atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aWxoAAAAASUVORK5CYII=");
  return new Blob([Uint8Array.from(png, ch => ch.charCodeAt(0))], { type: "image/png" });
}

export function createMockCompanyProfilePhoto(runtime: MockRuntime, team: Pick<CompanyTeamRepository, "getCurrentCompanyPermissions">): CompanyProfilePhotoRepository {
  async function authorize(access: AuthAccess, companyId: number, permission: string, signal?: AbortSignal) {
    const account = await mockAccount(runtime, access, "company", signal);
    const membership = await team.getCurrentCompanyPermissions(access, companyId, signal);
    function check() {
      signal?.throwIfAborted();
      access.assertRequestScope?.();
      if (account !== access.getAccountKey()) throw new ApiError(401, "ACCOUNT_CHANGED", "현재 로그인 상태를 다시 확인해 주세요.");
    }
    check();
    if (membership.companyId !== companyId || !membership.permissionCodes.includes(permission)) {
      throw new ApiError(403, "CM005", "이 회사 사진을 확인할 권한이 없어요.");
    }
    return { account, check };
  }
  const key = (companyId: number) => "company-profile-photo:" + companyId;

  return {
    async getCompanyProfilePhoto(access, companyId, signal) {
      const { account } = await authorize(access, companyId, "COMPANY_INFORMATION_VIEW", signal);
      const saved = runtime.store.read(account, key(companyId), () => false, (value): value is boolean => typeof value === "boolean");
      return saved ? syntheticPhoto() : null;
    },
    async replaceCompanyProfilePhoto(access, companyId, file, signal) {
      const { check } = await authorize(access, companyId, "COMPANY_INFORMATION_EDIT", signal);
      await validateCompanyProfilePhotoUpload(file);
      check();
      const { account } = await authorize(access, companyId, "COMPANY_INFORMATION_EDIT", signal);
      runtime.store.write(account, key(companyId), true);
      return { status: "saved", image: syntheticPhoto() };
    },
    async confirmCompanyProfilePhoto() {
      throw new ApiError(0, "COMPANY_PHOTO_CONFIRMATION_UNKNOWN", "현재 회사 사진을 먼저 확인해 주세요.");
    },
  };
}
