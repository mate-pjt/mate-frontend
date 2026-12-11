import { describe, expect, it, vi } from "vitest";
import { ApiError } from "@/data/shared/errors";
import { createCompanyProfilePhotoController, type CompanyPhotoView } from "@/features/company/company-profile-photo";
import type { CompanyProfilePhotoChange } from "@/data/company/client";
import { access } from "./helpers";

const oldImage = new Blob(["synthetic-old"]);
const newImage = new Blob(["synthetic-new"]);
const file = new File(["synthetic"], "fixture.png", { type: "image/png" });
const actor = { companyId: 7001, membershipId: 11, permissionCodes: ["COMPANY_INFORMATION_VIEW", "COMPANY_INFORMATION_EDIT"] };
const readOnly = { ...actor, permissionCodes: ["COMPANY_INFORMATION_VIEW"] };
const receipt: CompanyProfilePhotoChange = { status: "saved", image: newImage };
const confirmation = { kind: "company-profile-photo-confirmation" } as const;

function fixture() {
  const input = { access, companyId: 7001, isCurrent: vi.fn(() => true), onChange: vi.fn<(view: CompanyPhotoView) => void>(), onAccessLost: vi.fn(), onSaved: vi.fn() };
  const repo = { getCurrentCompanyPermissions: vi.fn().mockResolvedValue(actor),
    getCompanyProfilePhoto: vi.fn().mockResolvedValue(oldImage), replaceCompanyProfilePhoto: vi.fn().mockResolvedValue(receipt),
    confirmCompanyProfilePhoto: vi.fn().mockResolvedValue(receipt) };
  const flow = createCompanyProfilePhotoController(input, repo);
  flow.activate();
  const view = () => input.onChange.mock.lastCall?.[0];
  return { input, repo, flow, view };
}

describe("회사 사진 / 표시 및 제출 수명", () => {
  it("조회 leaf만 있으면 기존 사진은 보이지만 편집은 하지 않는다", async () => {
    const { flow, repo, view } = fixture();
    repo.getCurrentCompanyPermissions.mockResolvedValue(readOnly);
    await flow.load();
    expect(view()).toMatchObject({ canEdit: false, image: oldImage });
    await flow.save(file);
    expect(repo.replaceCompanyProfilePhoto).not.toHaveBeenCalled();
  });

  it("명확한 전송 실패는 기존 사진을 보존하고 명시적으로 새 세션을 재시도한다", async () => {
    const { flow, repo, input, view } = fixture();
    await flow.load();
    repo.replaceCompanyProfilePhoto.mockRejectedValueOnce(new ApiError(0, "COMPANY_PHOTO_TRANSFER_FAILED", "synthetic storage detail"));
    await flow.save(file);
    expect(view()).toMatchObject({ image: oldImage, notice: { action: "retry" } });
    expect(view()?.notice?.text).not.toContain("synthetic storage detail");
    expect(input.onSaved).not.toHaveBeenCalled();
    await flow.retry();
    expect(view()).toMatchObject({ image: newImage, notice: null });
    expect(repo.replaceCompanyProfilePhoto).toHaveBeenCalledTimes(2);
    expect(input.onSaved).toHaveBeenCalledOnce();
  });

  it("확정 여부 미확정이면 파일을 재전송하지 않고 현재 사진만 확인한다", async () => {
    const { flow, repo, input, view } = fixture();
    await flow.load();
    repo.replaceCompanyProfilePhoto.mockRejectedValueOnce(new ApiError(0, "COMPANY_PHOTO_CONFIRMATION_UNKNOWN", "synthetic"));
    await flow.save(file);
    expect(view()).toMatchObject({ image: oldImage, notice: { action: "read", requireRead: true } });
    await flow.save(file);
    repo.getCompanyProfilePhoto.mockResolvedValueOnce(newImage);
    await flow.retry();
    expect(repo.replaceCompanyProfilePhoto).toHaveBeenCalledOnce();
    expect(view()).toMatchObject({ image: newImage, notice: null });
    expect(input.onSaved).not.toHaveBeenCalled();
  });

  it("미확정 뒤 확인 GET이 반복 실패해도 쓰기 잠금이 유지된다", async () => {
    const { flow, repo, view } = fixture();
    await flow.load();
    repo.replaceCompanyProfilePhoto.mockRejectedValueOnce(new ApiError(0, "COMPANY_PHOTO_CONFIRMATION_UNKNOWN", "synthetic"));
    await flow.save(file);
    for (let i = 0; i < 2; i++) {
      repo.getCompanyProfilePhoto.mockRejectedValueOnce(new ApiError(503, null, "synthetic"));
      await flow.retry();
      expect(view()).toMatchObject({ image: oldImage, notice: { action: "read", requireRead: true } });
      await flow.save(file);
    }
    expect(repo.replaceCompanyProfilePhoto).toHaveBeenCalledOnce();
    repo.getCompanyProfilePhoto.mockResolvedValueOnce(newImage);
    await flow.retry();
    expect(view()).toMatchObject({ image: newImage, notice: null });
  });

  it("503 이후 새 업로드가 아닌 불투명한 재확정 경로를 사용한다", async () => {
    const { flow, repo, input, view } = fixture();
    await flow.load();
    repo.replaceCompanyProfilePhoto.mockResolvedValueOnce({ status: "retry-confirmation", confirmation });
    await flow.save(file);
    expect(view()).toMatchObject({ image: oldImage, notice: { action: "confirm" } });
    await flow.retry();
    expect(repo.confirmCompanyProfilePhoto).toHaveBeenCalledWith(expect.anything(), 7001, confirmation, expect.any(AbortSignal));
    expect(repo.replaceCompanyProfilePhoto).toHaveBeenCalledOnce();
    expect(input.onSaved).toHaveBeenCalledOnce();
  });

  it("저장 후 사진 읽기 실패는 재조회와 저장 성공을 구분한다", async () => {
    const { flow, repo, input, view } = fixture();
    await flow.load();
    repo.replaceCompanyProfilePhoto.mockResolvedValueOnce({ status: "saved", image: null });
    await flow.save(file);
    expect(input.onSaved).toHaveBeenCalledOnce();
    expect(view()).toMatchObject({ image: oldImage, notice: { action: "read", requireRead: true } });
    await flow.retry();
    expect(repo.getCompanyProfilePhoto).toHaveBeenCalledTimes(2);
    expect(repo.replaceCompanyProfilePhoto).toHaveBeenCalledOnce();
  });

  it("현재 사진만 로딩 실패하면 회사 편집 leaf를 추측하거나 없애지 않는다", async () => {
    const { flow, repo, view } = fixture();
    repo.getCompanyProfilePhoto.mockRejectedValueOnce(new ApiError(0, "COMPANY_PHOTO_READ_FAILED", "synthetic"));
    await flow.load();
    expect(view()).toMatchObject({ canEdit: true, notice: { action: "read" } });
    expect(view()?.notice?.requireRead).toBeUndefined();
  });

  it("업로드 때 편집 권한만 회수되면 조회와 사진은 유지한다", async () => {
    const { flow, repo, input, view } = fixture();
    await flow.load();
    repo.replaceCompanyProfilePhoto.mockRejectedValueOnce(new ApiError(403, "CM005", "synthetic"));
    repo.getCurrentCompanyPermissions.mockResolvedValueOnce(actor).mockResolvedValueOnce(readOnly);
    await flow.save(file);
    expect(view()).toMatchObject({ image: oldImage, canEdit: false });
    expect(input.onAccessLost).not.toHaveBeenCalled();
  });

  it.each([401, 404])("최종 인증/대상 오류(%i) 뒤에는 보호 사진을 지운다", async status => {
    const { flow, repo, input, view } = fixture();
    await flow.load();
    repo.replaceCompanyProfilePhoto.mockRejectedValueOnce(new ApiError(status, null, "synthetic"));
    await flow.save(file);
    expect(view()?.image).toBeNull();
    expect(input.onAccessLost).toHaveBeenCalledWith(status === 401 ? "unauthorized" : "denied");
  });

  it.each(["새 범위", "화면 종료"] as const)("%s 이후에는 늦은 성공과 중복 선택을 반영하지 않는다", async mode => {
    const { flow, repo, input } = fixture();
    await flow.load();
    const { promise, resolve } = Promise.withResolvers<CompanyProfilePhotoChange>();
    repo.replaceCompanyProfilePhoto.mockReturnValueOnce(promise);
    const save = flow.save(file);
    await vi.waitFor(() => expect(repo.replaceCompanyProfilePhoto).toHaveBeenCalledOnce());
    await flow.save(file);
    if (mode === "화면 종료") flow.dispose();
    else input.isCurrent.mockReturnValue(false);
    const updates = input.onChange.mock.calls.length;
    resolve(receipt);
    await save;
    expect(repo.replaceCompanyProfilePhoto).toHaveBeenCalledOnce();
    expect(input.onChange).toHaveBeenCalledTimes(updates);
    expect(input.onSaved).not.toHaveBeenCalled();
  });

  it("같은 회사의 소속 ID가 교체되면 저장을 거절한다", async () => {
    const { flow, repo, input, view } = fixture();
    await flow.load();
    repo.getCurrentCompanyPermissions.mockResolvedValueOnce({ ...actor, membershipId: 12 });
    await flow.save(file);
    expect(repo.replaceCompanyProfilePhoto).not.toHaveBeenCalled();
    expect(view()?.image).toBeNull();
    expect(input.onAccessLost).toHaveBeenCalledWith("denied");
  });
});
