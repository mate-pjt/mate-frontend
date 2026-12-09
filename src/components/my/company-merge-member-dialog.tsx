"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";

import { CloseIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { CheckboxSquare } from "@/components/ui/checkbox";
import { TextInput } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { defaultCompanyMergeDraft, normalizeCompanyMergeAction, planCompanyMergeMemberDecision } from "@/data/company/contracts";
import type { CompanyMergeMember, CompanyMergeMemberAction, CompanyMergeMemberDraft, CompanyMergeMemberSelection, CompanyMergeReview, CompanyMergeReviewOptions, TeamRole } from "@/data/company/contracts";
import { errorMessage } from "@/data/shared/errors";

const roleLabels: Record<TeamRole, string> = { VIEWER: "뷰어", AGENT: "대리인", ADMIN: "관리자" };
const selectedButton = "outline-primary-400! text-primary-400!";

export function CompanyMergeMemberDialog({ review, targets, selection, permissions, pending, loadOptions, onClose, onSubmit }: {
  review: CompanyMergeReview;
  targets: CompanyMergeMember[];
  selection: CompanyMergeMemberSelection;
  permissions: string[];
  pending: boolean;
  loadOptions: (signal: AbortSignal) => Promise<CompanyMergeReviewOptions>;
  onClose: () => void;
  onSubmit: (action: CompanyMergeMemberAction) => void;
}) {
  const single = selection.kind === "single" ? targets[0] : undefined;
  const initial = single ? single.draft ?? defaultCompanyMergeDraft(single) : null;
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useId();
  const [options, setOptions] = useState<CompanyMergeReviewOptions | null>(null);
  const [optionsError, setOptionsError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [representative, setRepresentative] = useState(initial?.representative ?? (single?.sourcePositionType === "CUSTOM" ? false : null));
  const [position, setPosition] = useState(initial?.targetPositionId?.toString() ?? "name");
  const [name, setName] = useState(initial?.targetPositionName ?? "");
  const [preset, setPreset] = useState<TeamRole>(initial?.permissionPreset ?? "VIEWER");
  const [extras, setExtras] = useState(initial?.extraPermissionCodes ?? []);
  const c = review.capabilities;
  const canEdit = c.canEditPosition && permissions.includes("COMPANY_MEMBER_PROFILE_EDIT");
  const canManage = c.canManagePermissions && permissions.includes("COMPANY_MEMBER_PERMISSION_MANAGE");
  const catalog = options?.catalog;
  const roles = catalog?.presets;
  const canAssign = c.canAssignRepresentative && roles?.find(role => role.role === "ADMIN")?.permissionCodes.every(code => permissions.includes(code));
  const base = roles?.find(role => role.role === preset)?.permissionCodes ?? [];
  const selected = [...base, ...extras];

  useEffect(() => {
    const element = dialog.current;
    const previous = document.activeElement;
    element?.showModal();
    return () => {
      element?.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadOptions(controller.signal).then(value => {
      if (!controller.signal.aborted) setOptions(value);
    }).catch(() => {
      if (!controller.signal.aborted) setOptionsError(true);
    });
    return () => controller.abort();
  }, [loadOptions, attempt]);

  function approval(draft: CompanyMergeMemberDraft | null) {
    const action = normalizeCompanyMergeAction({ kind: "members", decision: "APPROVE", selection, draft });
    if (action.kind !== "members") return null;
    planCompanyMergeMemberDecision(review, action, permissions, options ?? undefined);
    return action;
  }

  const draft: CompanyMergeMemberDraft = representative === true
    ? { representative: true, targetPositionId: null, targetPositionName: null, permissionPreset: "ADMIN", extraPermissionCodes: [] }
    : { representative: false, targetPositionId: position === "name" ? null : Number(position),
      targetPositionName: position === "name" ? name : null, permissionPreset: preset, extraPermissionCodes: extras };
  const fast = targets.every(member => member.decision === "PENDING" && member.draft?.representative === false
    && member.draft.targetPositionName === member.sourcePositionName && member.draft.permissionPreset === "VIEWER" && member.draft.extraPermissionCodes.length === 0);
  let approve: CompanyMergeMemberAction | null = null;
  let quickApprove: CompanyMergeMemberAction | null = null;
  let validation = "";
  if (options) {
    try {
      if (fast) quickApprove = approval(null);
    } catch {
      // The current actor cannot grant the saved default draft.
    }
    try {
      if (representative !== null) approve = approval(draft);
    } catch (error) { validation = errorMessage(error); }
  }
  const title = single ? `${single.displayName.trim() || "이름 미제공"} 님의 권한을 설정해 주세요!` : `팀원 ${targets.length}명의 검토 결정을 선택해 주세요`;
  const positions = options?.positions.filter(item => item.type === "CUSTOM") ?? [];

  return <dialog ref={dialog} aria-labelledby={`${field}-title`} aria-busy={pending}
    onCancel={event => { event.preventDefault(); if (!pending) onClose(); }}
    className="m-auto max-h-[90dvh] w-[calc(100vw-2rem)] max-w-[640px] overflow-y-auto rounded-[24px] border border-grayscale-200 bg-white p-0 text-grayscale-800 shadow-(--shadow-floating) backdrop:bg-grayscale-900/30">
    <div className="p-6 pb-0">
      <div className="flex justify-end">
        <button type="button" onClick={onClose} disabled={pending} aria-label="팀원 검토 창 닫기" className="inline-flex size-6 items-center justify-center disabled:opacity-40">
          <CloseIcon className="size-6" />
        </button>
      </div>
      <h2 id={`${field}-title`} className="mt-2 mb-6 break-words type-heading-7">{title}</h2>
      {single && <dl className="mb-6 grid grid-cols-2 gap-4 rounded-2xl bg-grayscale-50 p-4 type-body-7">
        {[
          ["이름", single.displayName.trim() || "미제공"], ["이메일", "미제공"],
          ["기존 유형", single.sourcePositionType === "REPRESENTATIVE" ? "대표자" : "팀원"], ["기존 직급", single.sourcePositionName],
        ].map(([label, value]) => <div className="min-w-0" key={label}><dt className="text-grayscale-600">{label}</dt><dd className="mt-1 break-words">{value}</dd></div>)}
      </dl>}
      {!options && (optionsError ? <div role="alert" className="space-y-2 type-body-7">
        <p>현재 회사의 직급과 권한을 확인하지 못했어요.</p>
        <Button variant="outline" size="sm" disabled={pending} onClick={() => { setOptionsError(false); setAttempt(value => value + 1); }}>직급과 권한 다시 조회</Button>
      </div> : <p role="status" className="type-body-7 text-grayscale-600">부여할 직급과 권한을 확인하고 있어요.</p>)}
      {options && <fieldset disabled={pending} className="space-y-6">
        <fieldset>
          <legend className="mb-2 type-body-3">대표자 여부</legend>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" className={representative === false ? selectedButton : ""} aria-pressed={representative === false}
              disabled={pending || (!canEdit && targets.some(member => member.sourcePositionType === "REPRESENTATIVE"))}
              onClick={() => { setRepresentative(false); if (representative) { setPreset("VIEWER"); setExtras([]); } }}>팀원</Button>
            <Button variant="outline" className={representative === true ? selectedButton : ""} aria-pressed={representative === true}
              disabled={pending || !canAssign} onClick={() => setRepresentative(true)}>대표자</Button>
          </div>
          {representative === true && <p className="mt-2 flex items-start gap-2 rounded-xl bg-grayscale-50 p-4 type-body-7">
            <Image src="/icon/24dp/important.svg" alt="" width={20} height={20} />
            대표자 직급과 관리자 전체 권한을 부여해요. 현재 회사 대표자의 별도 승인이 필요할 수 있어요.
          </p>}
        </fieldset>
        {representative === false && <>
          <div className="space-y-2">
            <p className="type-body-3">부여할 직급</p>
            <Select ariaLabel="부여할 직급" className="w-full" boxClassName="h-12! w-full! justify-between!" value={position} onValueChange={setPosition}
              disabled={pending || !canEdit} options={[
                { value: "name", label: "일반 직급명 입력" }, ...positions.map(item => ({ value: String(item.id), label: item.name })),
              ]} />
            {position === "name" && <div className="space-y-2">
              <label htmlFor={`${field}-name`} className="type-body-7">일반 직급명</label>
              <TextInput id={`${field}-name`} className="w-full!" value={name} onChange={event => setName(event.target.value)}
                readOnly={!canEdit} maxLength={30} autoComplete="off" />
            </div>}
          </div>
          <fieldset className="border-t border-grayscale-200 pt-4">
            <legend className="type-body-3">부여할 역할</legend>
            <div className="grid grid-cols-3 gap-2">{(["VIEWER", "AGENT", "ADMIN"] as const).map(role => {
              const available = roles?.find(item => item.role === role)?.permissionCodes.every(code => permissions.includes(code));
              return <Button key={role} variant="outline" className={preset === role ? selectedButton : ""} aria-pressed={preset === role}
                disabled={pending || !available || (role !== "VIEWER" && !canManage)} onClick={() => { setPreset(role); setExtras([]); }}>{roleLabels[role]}</Button>;
            })}</div>
          </fieldset>
          <div className="space-y-2">
            {catalog?.categories.map(category => <details key={category.code} className="rounded-lg bg-grayscale-50 p-4">
              <summary className="cursor-pointer type-body-6">{category.name} 권한 <span className="ml-1 text-primary">{category.permissions.filter(item => selected.includes(item.code)).length}개 선택</span></summary>
              <div className="mt-3 space-y-2">{category.permissions.map(item => <div className="flex items-start gap-2 type-body-7" key={item.code}>
                <CheckboxSquare ariaLabel={item.name} checked={selected.includes(item.code)}
                  disabled={pending || !canManage || base.includes(item.code) || !permissions.includes(item.code)}
                  onCheckedChange={checked => setExtras(previous => checked ? [...previous, item.code] : previous.filter(code => code !== item.code))} />
                <span>{item.name}<span className="block text-grayscale-600">{item.description}</span></span>
              </div>)}</div>
            </details>)}
          </div>
        </>}
        {validation && <p role="status" className="type-body-7 text-danger-emphasis">{validation}</p>}
      </fieldset>}
    </div>
    <div className="sticky bottom-0 mt-4 space-y-3 border-t border-grayscale-200 bg-white p-6">
      {quickApprove && <Button onClick={() => onSubmit(quickApprove)} variant="outline" className="w-full!" disabled={pending}>기본안으로 빠른 승인</Button>}
      <div className="flex gap-2">
        <Button variant="danger" size="xxl" className="min-w-0 flex-1" disabled={pending}
          onClick={() => onSubmit({ kind: "members", decision: "REJECT", selection, draft: null })}>팀원 제외</Button>
        <Button size="xxl" className="min-w-0 flex-1" disabled={!approve || pending} onClick={() => { if (approve) onSubmit(approve); }}>
          {pending ? "저장 중…" : "승인하기"}
        </Button>
      </div>
    </div>
  </dialog>;
}
