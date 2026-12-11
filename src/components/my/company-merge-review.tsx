"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { CheckboxSquare } from "@/components/ui/checkbox";
import { Pagination } from "@/components/ui/pagination";
import { canSubmitCompanyMerge, companyMergeRepresentativeCandidates, companyMergeSelectedMembers } from "@/data/company/contracts";
import type { CompanyMergeAction, CompanyMergeCase, CompanyMergeMember, CompanyMergeMemberSelection, CompanyMergeReview, CompanyMergeReviewAction, CompanyMergeReviewOptions } from "@/data/company/contracts";
import type { CompanyMergeSnapshot } from "@/features/company/company-merge";
import { teamRoleLabel } from "@/features/company/team";
import { CompanyMergeFinalReview } from "./company-merge-finalization";
import { CompanyMergeMemberDialog } from "./company-merge-member-dialog";

const pageSize = 20;
const memberState = { PENDING: "대기", APPROVED: "승인", REJECTED: "제외" };
const settingsState = { PENDING: "검토 대기", TRANSFER: "이전 선택", SKIP: "건너뛰기 선택", NOT_APPLICABLE: "해당 없음" };
type ReviewStep = "members" | "company" | "finalization";

function Step({ icon, label, current, complete, disabled, onClick }: {
  icon: string; label: string; current?: boolean; complete?: boolean; disabled?: boolean; onClick?: () => void;
}) {
  return <button type="button" aria-current={current ? "step" : undefined} disabled={disabled} onClick={onClick}
    className={`inline-flex min-h-12 items-center gap-2 rounded-xl px-3 py-2 type-body-2 sm:px-[18px] sm:text-lg ${current ? "bg-grayscale-800 text-white" : "bg-grayscale-50 text-grayscale-700"} disabled:cursor-not-allowed disabled:opacity-40`}>
    <Image src={`/icon/24dp/${icon}.svg`} width={20} height={20} className="m-0.5 shrink-0" alt="" />
    {label}{complete && <span className={`type-body-7 ${current ? "text-white" : "text-primary"}`}>✓ 검토 완료</span>}
  </button>;
}

function CompanySettings({ review, pending, canDecide, onSubmit }: {
  review: CompanyMergeReview; pending: boolean; canDecide: boolean; onSubmit: (action: CompanyMergeReviewAction) => void;
}) {
  const { settings, settingsDecision } = review;
  if (settingsDecision === "NOT_APPLICABLE") return <p className="type-body-3 text-grayscale-700">기존 회사 안에서 진행하는 검토라 이전할 회사 정보가 없어요.</p>;
  return <section aria-labelledby="merge-company-summary">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <h2 id="merge-company-summary" className="type-heading-9.5 text-grayscale-700">회사 정보 요약</h2>
      <span className="rounded-md bg-grayscale-50 px-2 py-1 type-body-7 text-grayscale-700">{settingsState[settingsDecision]}</span>
    </div>
    {settings ? <dl className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      {[
        ["확인 업종", `${settings.userConfirmedIndustryCount}개`],
        ["수동 시공능력", `${settings.manualCapabilityCount}건`],
        ["수동 기업 인증", `${settings.manualCertificationCount}건`],
        ["공고 선호", settings.hasBidNoticePreference ? "설정됨" : "설정 안 됨"],
      ].map(([label, value]) => <div className="min-w-0 space-y-4 rounded-xl bg-grayscale-50 p-4" key={label}>
        <dt className="type-body-7 text-grayscale-700">{label}</dt>
        <dd className="type-heading-3 text-grayscale-800">{value}</dd>
      </div>)}
    </dl> : <p role="status" className="type-body-3 text-grayscale-700">현재 사건의 회사 정보 요약을 확인할 수 없어요. 상태를 다시 확인해 주세요.</p>}
    {canDecide ? <>
      <p className="mt-4 type-body-7 text-grayscale-700">가져오기를 선택하면 통합 확정 시 인증 회사에 같은 항목이 없는 값만 이전돼요.</p>
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <Button variant="gray" aria-pressed={settingsDecision === "SKIP"} disabled={pending || settingsDecision === "SKIP"}
          onClick={() => onSubmit({ kind: "settings", decision: "SKIP" })}>가져오지 않기</Button>
        <Button aria-pressed={settingsDecision === "TRANSFER"} disabled={pending || settingsDecision === "TRANSFER"}
          onClick={() => onSubmit({ kind: "settings", decision: "TRANSFER" })}>인증 회사로 가져오기</Button>
      </div>
    </> : settings && <p className="mt-4 type-body-7 text-grayscale-700">회사 정보 결정을 저장하려면 회사 정보 수정 권한이 필요해요.</p>}
  </section>;
}

function RepresentativeApproval({ review, type, canApprove, pending, onSubmit }: {
  review: CompanyMergeReview; type: CompanyMergeCase["type"]; canApprove: boolean; pending: boolean; onSubmit: (action: CompanyMergeReviewAction) => void;
}) {
  if (review.representativeApproval === "NOT_REQUIRED") return null;
  const candidates = companyMergeRepresentativeCandidates(review.members, type);
  return <section aria-labelledby="merge-representative-approval" className="mt-6 space-y-3 rounded-xl bg-grayscale-50 p-4">
    <h2 id="merge-representative-approval" className="type-heading-9">현재 대표자 승인</h2>
    <ul className="list-disc pl-5 type-body-7">{candidates.map(member => <li key={member.membershipId}>{member.displayName.trim() || "이름 미제공"}</li>)}</ul>
    <p className="type-body-7 text-grayscale-700">{review.representativeApproval === "APPROVED" ? "현재 검토 내용에 대한 대표자 승인이 저장됐어요."
      : "현재 검토 내용과 대표자 후보를 기존 대표자가 승인해야 해요."}</p>
    {canApprove && <Button disabled={pending} onClick={() => onSubmit({ kind: "representative-approval" })}>대표자 후보 승인</Button>}
  </section>;
}

function MemberDecision({ member }: { member: CompanyMergeMember }) {
  if (member.decision === "REJECTED") return "—";
  if (!member.draft) return "직급·권한 설정 필요";
  if (member.draft.representative) return "대표자 · 관리자";
  return <>{member.draft.targetPositionName || "선택한 직급"} · {teamRoleLabel(member.draft.permissionPreset)}
    {member.draft.extraPermissionCodes.length > 0 && ` + 권한 ${member.draft.extraPermissionCodes.length}개`}</>;
}

export function CompanyMergeReviewView({ snapshot, review, pending, loadOptions, onReload, onSubmit, onReject }: {
  snapshot: CompanyMergeSnapshot; review: CompanyMergeReview; pending: boolean;
  loadOptions: (signal: AbortSignal) => Promise<CompanyMergeReviewOptions>;
  onReload: () => void; onSubmit: (action: CompanyMergeReviewAction | { kind: "finalize" }) => void;
  onReject: () => void;
}) {
  const params = useSearchParams();
  const [selection, setSelection] = useState<number[]>([]);
  const [group, setGroup] = useState("");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<CompanyMergeMemberSelection | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const focusStep = useRef(false);
  const { value, actor } = snapshot;
  const allowed = (kind: CompanyMergeAction["kind"]) => canSubmitCompanyMerge(value, actor.companyId, actor.permissionCodes, kind);
  const canReview = allowed("members");
  const reject = allowed("reject") ? onReject : undefined;
  const membersReady = review.members.every(member => member.decision !== "PENDING");
  const settingsReady = review.settingsDecision !== "PENDING";
  const allReviewed = membersReady && settingsReady && review.representativeApproval !== "REQUIRED";
  const canFinalize = allowed("finalize");
  const requestedStep = params.get("step");
  const step: ReviewStep = canFinalize && requestedStep === "finalization" ? "finalization"
    : membersReady && (requestedStep === "company" || requestedStep === "finalization") ? "company" : "members";
  const totalPages = Math.ceil(review.members.length / pageSize);
  const groups = new Map(review.members.map(member => [member.sourcePositionId, member.sourcePositionName]));
  const targets = dialog ? companyMergeSelectedMembers(review.members, dialog) : [];
  const displayed = review.members.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => {
    const onBackOrForward = () => { setDialog(null); focusStep.current = true; };
    window.addEventListener("popstate", onBackOrForward);
    return () => window.removeEventListener("popstate", onBackOrForward);
  }, []);

  useEffect(() => {
    if (focusStep.current) {
      focusStep.current = false;
      heading.current?.focus();
    }
  }, [step]);

  function navigateStep(nextStep: ReviewStep) {
    if (nextStep === step) return;
    const url = new URL(window.location.href);
    if (nextStep === "members") url.searchParams.delete("step");
    else url.searchParams.set("step", nextStep);
    focusStep.current = true;
    window.history.pushState(null, "", url);
  }

  return <>
    <div className="mb-8 sm:p-2">
      <h1 ref={heading} tabIndex={-1} className="type-heading-1 text-grayscale-900 max-sm:text-2xl">{value.type === "CROSS_COMPANY"
        ? "들어온 통합 요청을 검토해 주세요!" : "기존 회사의 인증 검토"}</h1>
      <p className="mt-2 type-heading-10 text-grayscale-600">팀원의 직급과 권한을 확인하고 회사 정보 이전 여부를 선택해 주세요.</p>
    </div>
    <nav aria-label="통합 검토 단계" className="mb-6 flex flex-wrap gap-2">
      <Step icon="merge-review-team" label="기존 팀원" current={step === "members"} complete={membersReady}
        disabled={pending} onClick={() => navigateStep("members")} />
      <Step icon="merge-review-company" label="회사 정보" current={step === "company"} complete={settingsReady}
        disabled={!membersReady || pending} onClick={() => navigateStep("company")} />
      <Step icon="merge-review-finish" label="회사 통합" current={step === "finalization"} complete={canFinalize}
        disabled={!canFinalize || pending} onClick={() => navigateStep("finalization")} />
    </nav>
    {step === "finalization" ? <CompanyMergeFinalReview value={value} review={review} pending={pending}
      onFinalize={() => onSubmit({ kind: "finalize" })} onBack={() => navigateStep("company")} onReject={reject} />
    : step === "company" ? <>
      <CompanySettings review={review} pending={pending} canDecide={allowed("settings")} onSubmit={onSubmit} />
      {settingsReady && <RepresentativeApproval review={review} type={value.type} pending={pending} canApprove={allowed("representative-approval")} onSubmit={onSubmit} />}
      <div className="mt-5 flex flex-wrap justify-between gap-2">
        <Button variant="text_gray" size="xs" disabled={pending} onClick={() => navigateStep("members")}>기존 팀원으로 돌아가기</Button>
        {canFinalize && <Button disabled={pending} onClick={() => navigateStep("finalization")}>통합 내용 확인하기</Button>}
        {allReviewed && !canFinalize && <p role="status" className="self-center type-body-7 text-grayscale-700">현재 상태나 권한으로 통합을 확정할 수 없어요.</p>}
      </div>
    </> : <>
      {review.members.length ? <div className="overflow-x-auto">
        <table aria-label="통합 검토 대상 팀원" className="w-full min-w-[590px] border-separate border-spacing-y-0 type-body-7 text-grayscale-800">
          <thead className="text-left text-grayscale-600">
            <tr>
              {canReview && <th scope="col" className="w-10 p-2 font-medium"><span className="sr-only">선택</span></th>}
              <th scope="col" className="p-2 font-medium">상태</th>
              <th scope="col" className="p-2 font-medium">이름</th>
              <th scope="col" className="hidden p-2 font-medium sm:table-cell">이메일</th>
              <th scope="col" className="p-2 font-medium">기존 직급</th>
              <th scope="col" className="p-2 font-medium">부여할 권한</th>
              {canReview && <th scope="col" className="p-2 text-right font-medium">작업</th>}
            </tr>
          </thead>
          <tbody>{displayed.map(member => {
            const name = member.displayName.trim() || "이름 미제공";
            const checked = selection.includes(member.membershipId);
            return <tr key={member.membershipId} className="odd:bg-grayscale-50">
              {canReview && <td className="rounded-l-lg px-2">
                <CheckboxSquare ariaLabel={`${name} 선택`} checked={checked} disabled={pending || (!checked && selection.length >= 200)}
                  onCheckedChange={next => setSelection(previous => next ? [...previous, member.membershipId] : previous.filter(id => id !== member.membershipId))} />
              </td>}
              <td className="px-2 py-3"><span className={member.decision === "APPROVED" ? "text-primary" : "text-grayscale-700"}>{memberState[member.decision]}</span></td>
              <th scope="row" className="break-words px-2 py-3 text-left font-medium">{name}</th>
              <td className="hidden px-2 py-3 text-grayscale-600 sm:table-cell">미제공</td>
              <td className="break-words px-2 py-3">{member.sourcePositionName}</td>
              <td className="break-words px-2 py-3"><MemberDecision member={member} /></td>
              {canReview && <td className="rounded-r-lg px-2 py-3 text-right">
                <Button size="sm" disabled={pending} aria-label={`${name} 검토`} onClick={() => setDialog({ kind: "single", membershipId: member.membershipId })}>검토</Button>
              </td>}
            </tr>;
          })}</tbody>
        </table>
      </div> : <p className="py-6 type-body-3 text-grayscale-700">검토할 기존 팀원이 없어요.</p>}
      {totalPages > 1 && <div className="mt-6 flex justify-center"><Pagination page={page} totalPages={totalPages} onPageChange={setPage} ariaLabel="통합 검토 팀원 페이지" /></div>}
      {canReview && review.members.length > 0 && <div className="mt-5 flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" disabled={!selection.length || pending}
          onClick={() => setDialog({ kind: "selected", membershipIds: selection })}>선택 팀원 검토{selection.length ? ` (${selection.length}명)` : ""}</Button>
        <select aria-label="기존 직급으로 묶기" value={group} onChange={event => setGroup(event.target.value)} disabled={pending}
          className="h-10 max-w-full rounded-lg border border-grayscale-200 bg-white px-2 type-body-7">
          <option value="">기존 직급 선택</option>
          {[...groups].map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
        <Button variant="outline" size="sm" disabled={!group || pending} onClick={() => setDialog({ kind: "position", sourcePositionId: Number(group) })}>직급 그룹 검토</Button>
      </div>}
      {value.type === "IN_PLACE_MEMBER_REVIEW" && <RepresentativeApproval review={review} type={value.type} pending={pending}
        canApprove={membersReady && allowed("representative-approval")} onSubmit={onSubmit} />}
      <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
        {!membersReady && <p className="type-body-7 text-grayscale-700">모든 팀원의 검토를 저장한 뒤 회사 정보를 확인할 수 있어요.</p>}
        <Button disabled={pending || !membersReady} onClick={() => navigateStep("company")}>회사 정보 검토하기</Button>
      </div>
    </>}
    <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
      {allReviewed && step !== "finalization" && <p role="status" className="type-body-6 text-primary">팀원과 회사 정보 검토를 마쳤어요.</p>}
      {step !== "finalization" && reject && <Button onClick={reject} variant="text_gray" className="underline" disabled={pending}>통합 요청 거절하기</Button>}
      <Button onClick={onReload} className="ml-auto" variant="text_gray" size="xs" disabled={pending}>상태 다시 확인</Button>
    </div>
    {dialog && step === "members" && targets.length > 0 && canReview && <CompanyMergeMemberDialog review={review} targets={targets} selection={dialog}
      pending={pending} permissions={actor.permissionCodes} loadOptions={loadOptions} onClose={() => setDialog(null)} onSubmit={onSubmit} />}
  </>;
}
