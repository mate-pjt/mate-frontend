import {
  confirmCompanyProfilePhoto,
  getCompanyProfilePhoto,
  getCurrentCompanyPermissions,
  replaceCompanyProfilePhoto,
  type CompanyProfilePhotoConfirmation,
  type CompanyProfilePhotoChange,
  type CompanyProfilePhotoRepository,
  type CompanyTeamRepository,
} from "@/data/company/client";
import { ApiError } from "@/data/shared/errors";
import type { AuthAccess } from "@/data/shared/http";

type PhotoAction = "read" | "retry" | "confirm";
type PhotoNotice = { text: string; action?: PhotoAction; requireRead?: boolean };
export type CompanyPhotoView = {
  image: Blob | null;
  canEdit: boolean;
  pending: "read" | "write" | null;
  notice: PhotoNotice | null;
};

export const initialCompanyPhotoView: CompanyPhotoView = { image: null, canEdit: false, pending: "read", notice: null };

type PhotoRepository = CompanyProfilePhotoRepository & Pick<CompanyTeamRepository, "getCurrentCompanyPermissions">;
const repository: PhotoRepository = { getCompanyProfilePhoto, getCurrentCompanyPermissions, replaceCompanyProfilePhoto, confirmCompanyProfilePhoto };
type PhotoFlow = {
  access: AuthAccess;
  companyId: number;
  isCurrent: () => boolean;
  onChange: (view: CompanyPhotoView) => void;
  onAccessLost: (status: "unauthorized" | "denied") => void;
  onSaved: () => void;
};

function message(error: unknown) {
  if (error instanceof ApiError) {
    if (error.code === "COMPANY_PHOTO_EMPTY_FILE") return "빈 파일은 올릴 수 없어요. 다른 사진을 선택해 주세요.";
    if (error.status === 413) return "5MB 이하의 사진을 선택해 주세요.";
    if (error.status === 415) return "올바른 JPG 또는 PNG 사진을 선택해 주세요.";
    if (error.status === 422) return "사진을 확인하지 못했어요. 파일을 다시 선택하거나 업로드해 주세요.";
    if (error.code === "COMPANY_PHOTO_TRANSFER_EXPIRED") return "업로드 시간이 지났어요. 다시 시도해 주세요.";
  }
  return "사진을 바꾸지 못했어요. 다시 시도해 주세요.";
}

export function createCompanyProfilePhotoController(input: PhotoFlow, api: PhotoRepository = repository) {
  const { companyId, access } = input;
  let active = false;
  let operation: AbortController | null = null;
  let membershipId: number | undefined;
  let view = initialCompanyPhotoView;
  let draft: File | null = null;
  let confirmation: CompanyProfilePhotoConfirmation | null = null;

  const current = (run: AbortController) => active && operation === run && !run.signal.aborted && input.isCurrent();
  function publish(run: AbortController, update: Partial<CompanyPhotoView>) {
    if (!current(run)) return;
    view = { ...view, ...update };
    input.onChange(view);
  }
  function begin(pending: "read" | "write") {
    if (operation || !active || !input.isCurrent()) return null;
    const run = new AbortController();
    operation = run;
    publish(run, { pending, notice: null });
    return run;
  }
  function finish(run: AbortController) {
    if (operation !== run) return;
    publish(run, { pending: null });
    operation = null;
  }
  function scoped(run: AbortController): AuthAccess {
    const check = () => {
      if (!current(run)) throw new DOMException("aborted", "AbortError");
      access.assertRequestScope?.();
    };
    return { ...access, assertRequestScope: check, getAccessToken: () => { check(); return access.getAccessToken(); },
      refresh: options => { check(); return access.refresh(options); } };
  }

  function loseAccess(run: AbortController, error: unknown) {
    if (!(error instanceof ApiError)) return false;
    const unauthorized = error.status === 401 || error.code === "AC002" || error.code === "AC003"
      || error.code === "AUTHENTICATION_ACCOUNT_NOT_ACTIVE";
    const denied = error.status === 403 || error.status === 404;
    if (!unauthorized && !denied) return false;
    draft = null;
    confirmation = null;
    publish(run, { image: null, canEdit: false, notice: null });
    input.onAccessLost(unauthorized ? "unauthorized" : "denied");
    run.abort();
    return true;
  }

  async function permissions(run: AbortController, scopedAccess: AuthAccess) {
    const membership = await api.getCurrentCompanyPermissions(scopedAccess, companyId, run.signal);
    scopedAccess.assertRequestScope?.();
    if (membership.companyId !== companyId || !membership.permissionCodes.includes("COMPANY_INFORMATION_VIEW")
      || (membershipId !== undefined && membershipId !== membership.membershipId)) {
      throw new ApiError(403, "COMPANY_PHOTO_SCOPE_CHANGED", "현재 회사 소속과 권한을 다시 확인해 주세요.");
    }
    membershipId = membership.membershipId;
    const canEdit = membership.permissionCodes.includes("COMPANY_INFORMATION_EDIT");
    publish(run, { canEdit });
    return canEdit;
  }

  async function load() {
    const requireRead = view.notice?.requireRead;
    const run = begin("read");
    if (!run) return;
    draft = null;
    confirmation = null;
    const scopedAccess = scoped(run);
    try {
      await permissions(run, scopedAccess);
      const image = await api.getCompanyProfilePhoto(scopedAccess, companyId, run.signal);
      await permissions(run, scopedAccess);
      publish(run, { image });
    } catch (error) {
      if (current(run) && !loseAccess(run, error)) {
        publish(run, { notice: { text: "회사 사진을 확인하지 못했어요.", action: "read", requireRead } });
      }
    } finally { finish(run); }
  }

  async function save(file: File | null) {
    if (!view.canEdit) return;
    const retry = file === null ? confirmation : null;
    if (!file && !retry) return;
    const run = begin("write");
    if (!run) return;
    draft = file;
    confirmation = null;
    const scopedAccess = scoped(run);
    let sent = false;
    try {
      if (!await permissions(run, scopedAccess)) {
        draft = null;
        publish(run, { notice: { text: "회사 사진을 바꿀 권한이 없어요." } });
        return;
      }
      sent = true;
      const result: CompanyProfilePhotoChange = retry
        ? await api.confirmCompanyProfilePhoto(scopedAccess, companyId, retry, run.signal)
        : await api.replaceCompanyProfilePhoto(scopedAccess, companyId, file!, run.signal);
      if (!current(run)) return;
      draft = null;
      if (result.status === "retry-confirmation") {
        confirmation = result.confirmation;
        publish(run, { notice: { text: "파일은 올렸지만 저장소에서 사진을 확인하지 못했어요. 사진 저장만 다시 시도할 수 있어요.", action: "confirm" } });
        return;
      }
      try {
        await permissions(run, scopedAccess);
      } catch (error) {
        if (!current(run) || loseAccess(run, error)) return;
        publish(run, { canEdit: false, notice: { text: "사진은 바꿨지만 현재 권한을 확인하지 못했어요.", action: "read", requireRead: true } });
        input.onSaved();
        return;
      }
      if (!current(run)) return;
      if (result.image) publish(run, { image: result.image });
      else publish(run, { notice: { text: "사진은 바꿨지만 새 사진을 불러오지 못했어요.", action: "read", requireRead: true } });
      input.onSaved();
    } catch (error) {
      if (!current(run)) return;
      if (sent && error instanceof ApiError && error.status === 403) {
        draft = null;
        try {
          await permissions(run, scopedAccess);
          publish(run, { canEdit: false, notice: { text: "회사 사진을 바꿀 권한을 확인하지 못했어요.", action: "read" } });
        } catch (permissionError) {
          if (current(run) && !loseAccess(run, permissionError)) {
            publish(run, { canEdit: false, notice: { text: "현재 회사 소속과 권한을 확인하지 못했어요.", action: "read" } });
          }
        }
        return;
      }
      if (loseAccess(run, error)) return;
      if (error instanceof ApiError && error.code === "COMPANY_PHOTO_CONFIRMATION_UNKNOWN") {
        draft = null;
        publish(run, { notice: { text: "사진이 바뀌었는지 확인하지 못했어요. 현재 사진을 먼저 확인해 주세요.", action: "read", requireRead: true } });
      } else if (retry && !sent) {
        confirmation = retry;
        publish(run, { notice: { text: "사진을 저장하기 전에 현재 권한을 확인하지 못했어요.", action: "confirm" } });
      } else {
        if (error instanceof ApiError && ([413, 415].includes(error.status) || error.code === "COMPANY_PHOTO_EMPTY_FILE")) draft = null;
        publish(run, { notice: { text: message(error), action: draft ? "retry" : undefined } });
      }
    } finally { finish(run); }
  }

  return {
    activate() { active = true; },
    dispose() {
      active = false;
      operation?.abort();
      operation = null;
      membershipId = undefined;
      draft = null;
      confirmation = null;
      view = initialCompanyPhotoView;
    },
    load,
    save: (file: File) => {
      if (view.notice?.action === "confirm" || view.notice?.requireRead) return;
      return save(file);
    },
    retry() {
      if (view.notice?.action === "confirm") return save(null);
      if (view.notice?.action === "retry" && draft) return save(draft);
      return load();
    },
    imageFailed(image: Blob) {
      if (!active || !input.isCurrent() || view.image !== image) return;
      view = { ...view, image: null, notice: view.notice ?? { text: "회사 사진을 표시하지 못했어요.", action: "read" } };
      input.onChange(view);
    },
  };
}
