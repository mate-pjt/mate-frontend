import Image from "next/image";

import { Button, ButtonLink } from "@/components/ui/button";
import type { CompanyMergeCase, CompanyMergeReview } from "@/data/company/contracts";
import type { CompanyMergeSnapshot } from "@/features/company/company-merge";
import { teamDate } from "@/features/company/team";

function transferSummary(review: CompanyMergeReview) {
  if (review.settingsDecision === "NOT_APPLICABLE") return "해당 없음";
  if (review.settingsDecision === "SKIP") return "가져올 회사 정보 없음";
  const settings = review.settings;
  if (!settings) return "이전 선택 · 세부 요약 미제공";
  return `업종 ${settings.userConfirmedIndustryCount}개, 시공능력 ${settings.manualCapabilityCount}건, 기업 인증 ${settings.manualCertificationCount}건, 공고 선호 ${settings.hasBidNoticePreference ? "있음" : "없음"}`;
}

export function CompanyMergeFinalReview({ value, review, pending, onFinalize, onBack, onReject }: {
  value: CompanyMergeCase; review: CompanyMergeReview; pending: boolean; onFinalize: () => void; onBack: () => void; onReject?: () => void;
}) {
  const approved = review.members.filter(member => member.decision === "APPROVED");
  const excluded = review.members.length - approved.length;
  const inPlace = value.type === "IN_PLACE_MEMBER_REVIEW";
  const summary = [
    ["회사명", value.verified.name],
    ["함께할 팀원", approved.length ? approved.map(({ displayName, draft }) => {
      const position = draft?.representative ? "대표자" : draft?.targetPositionName;
      const name = displayName.trim() || "이름 미제공";
      return position ? `${name}(${position})` : name;
    }).join(", ") : "0명"],
    ["가져올 회사 정보", transferSummary(review)],
  ];

  return <section aria-labelledby="merge-final-review" className="mx-auto mt-8 w-full max-w-[540px] text-center lg:mt-[139px]">
    <div className="flex flex-col items-center gap-4">
      <Image src="/icon/24dp/check_circle.svg" width={80} height={80} alt="" />
      <div className="space-y-2">
        <h2 id="merge-final-review" className="type-heading-7 text-grayscale-800">
          {inPlace ? "검토 결과를 기존 회사에 반영할까요?" : "검토가 완료되었어요. 하나로 통합할까요?"}
        </h2>
        <p className="type-body-3 text-grayscale-700">
          {inPlace ? "팀원 검토 결과에 따라 기존 소속과 권한을 정리해요." : "팀원 권한 설정과 회사 정보 검토 결과가 적용돼요!"}
        </p>
      </div>
    </div>
    <dl className="mt-6 space-y-4 rounded-xl bg-grayscale-50 p-4 text-left">
      {summary.map(([label, text]) => <div key={label} className="grid grid-cols-[minmax(0,2fr)_minmax(0,5fr)] items-start gap-3">
        <dt className="type-body-7 text-grayscale-700">{label}</dt>
        <dd className="break-words text-right type-body-2 text-grayscale-800">{text}</dd>
      </div>)}
    </dl>
    {inPlace ? excluded > 0 && <p className="mt-3 type-body-7 text-grayscale-700">확정하면 제외한 팀원 {excluded}명의 소속이 종료돼요.</p>
      : <p className="mt-3 type-body-7 text-grayscale-700">확정하면 원본 회사의 소속이 종료되고, 원본 회사 문서는 별도로 정리돼요.</p>}
    <div className="mt-8 flex flex-col items-center gap-3 sm:mt-[50px]">
      <Button className="min-h-12 w-full" disabled={pending} onClick={onFinalize}>
        {pending ? "통합 결과 확인 중…" : inPlace ? "검토 결과 반영하기" : "검토 결과대로 통합하기"}
      </Button>
      {onReject && <Button disabled={pending} variant="text_gray" className="underline" onClick={onReject}>통합 요청 거절하기</Button>}
      <Button disabled={pending} variant="text_gray" size="xs" onClick={onBack}>회사 정보 다시 보기</Button>
    </div>
  </section>;
}

export function CompanyMergeCompletion({ snapshot, onReload }: {
  snapshot: CompanyMergeSnapshot; onReload: () => void;
}) {
  const { value, actor, sessionWarning } = snapshot;
  const inPlace = value.type === "IN_PLACE_MEMBER_REVIEW";

  return <section aria-labelledby="merge-completed" className="mx-auto w-full max-w-[540px] py-14 text-center sm:py-24">
    <Image src="/icon/24dp/check_circle.svg" width={80} height={80} alt="" className="mx-auto" />
    <h1 id="merge-completed" className="mt-4 type-heading-1 text-grayscale-800 max-sm:text-2xl">
      {inPlace ? "회사 인증 검토를 완료했어요." : "회사 통합이 완료됐어요."}
    </h1>
    <p className="mt-2 type-body-3 text-grayscale-700">
      {inPlace ? `팀원 ${value.finalizedMemberCount}명의 검토 결과를 반영했어요.` : `팀원 ${value.finalizedMemberCount}명이 인증 회사로 이전됐어요.`}
    </p>
    <dl className="mt-6 space-y-3 rounded-xl bg-grayscale-50 p-4 text-left">
      <div className="flex flex-wrap justify-between gap-x-3"><dt className="type-body-7 text-grayscale-700">회사명</dt><dd className="break-words type-body-2 text-grayscale-800">{value.verified.name}</dd></div>
      {value.finalizedAt && <div className="flex flex-wrap justify-between gap-x-3"><dt className="type-body-7 text-grayscale-700">확정 시각</dt><dd className="type-body-2 text-grayscale-800">{teamDate(value.finalizedAt, true)} KST</dd></div>}
      {!inPlace && <div className="flex flex-wrap justify-between gap-x-3"><dt className="type-body-7 text-grayscale-700">원본 회사 자료</dt><dd className="type-body-2 text-grayscale-800">별도 정리 대상</dd></div>}
    </dl>
    {sessionWarning && <p role="status" className="mt-4 rounded-lg bg-primary-100 p-3 type-body-3 text-grayscale-800">
      통합 결과는 확인했어요. 로그인 상태를 갱신하려면 상태를 다시 확인해 주세요.
    </p>}
    <div className="mt-6 flex flex-wrap justify-center gap-3">
      {!sessionWarning && actor.permissionCodes.includes("COMPANY_INFORMATION_VIEW") && <ButtonLink href="/my/company">나의 회사 정보</ButtonLink>}
      {!sessionWarning && actor.permissionCodes.includes("COMPANY_MEMBER_LIST_VIEW") && <ButtonLink href="/my/team" variant="outline">함께하는 팀원</ButtonLink>}
      <Button variant="text_gray" onClick={onReload}>상태 다시 확인</Button>
    </div>
  </section>;
}
