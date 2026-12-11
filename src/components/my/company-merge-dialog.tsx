"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { CloseIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { companyMergeRejectionReasonLimit, normalizeCompanyMergeAction, type CompanyMergeAction, type CompanyMergeReviewAction } from "@/data/company/contracts";
import { errorMessage } from "@/data/shared/errors";

export type MergeDialogIntent = Exclude<CompanyMergeAction, CompanyMergeReviewAction | { kind: "decline" | "reject" | "finalize" }>
  | { kind: "decline" } | { kind: "reject" } | { kind: "eligibility" };

const copy = {
  request: { title: "검토를 신청할까요?", description: "인증 회사에 검토 신청을 보내요. 검토는 접수 후 시작돼요.", submit: "검토 신청 보내기" },
  propose: { title: "최초 통합 제안을 보낼까요?", description: "원본 회사에 제안을 보내고 응답을 기다려요.", submit: "최초 제안 보내기" },
  accept: { title: "통합 제안을 수락할까요?", description: "수락하면 검토가 시작돼요. 팀원과 회사 정보의 이전은 검토와 별도 확정이 필요해요.", submit: "제안 수락하기" },
  decline: { title: "통합 제안을 거절할까요?", description: "거절 사유가 인증 회사에 전달돼요.", submit: "제안 거절하기" },
  reject: { title: "회사 통합 요청을 거절할까요?", description: "이 요청의 검토가 끝나고, 원본 회사에 거절 사유가 전달돼요.", submit: "거절하기" },
  eligibility: { title: "회사 통합 자격 확인", description: "같은 사업자번호의 미인증 회사와 인증 회사가 현재 통합 사건으로 연결돼야 해요. 신청·제안·응답은 현재 회사에서 해당 권한이 있는 구성원이 할 수 있어요.", submit: "확인" },
};

export function CompanyMergeDialog({ intent, pending, close, submit }: {
  intent: MergeDialogIntent;
  pending: boolean;
  close: () => void;
  submit: (action: CompanyMergeAction) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  function dismiss() {
    dialog.current?.close();
    close();
  }
  const { title, description, submit: label } = copy[intent.kind];
  const rejection = intent.kind === "reject";
  const hasReason = intent.kind === "decline" || rejection;
  const reasonDescription = [rejection ? "merge-reason-count" : null, error ? "merge-decline-error" : null].filter(Boolean).join(" ") || undefined;
  return (
    <dialog ref={dialog} aria-labelledby="merge-dialog-title" aria-describedby="merge-dialog-description" aria-busy={pending}
      className={`m-auto max-h-[90dvh] w-[calc(100vw-2rem)] max-w-[420px] overflow-auto rounded-3xl border border-grayscale-200 bg-basic-white p-6 ${rejection ? "backdrop:bg-black/30" : "backdrop:bg-grayscale-900/50"}`}
      onCancel={event => { event.preventDefault(); if (!pending) dismiss(); }}>
      <form onSubmit={event => {
        event.preventDefault();
        if (pending) return;
        if (intent.kind === "eligibility") { dismiss(); return; }
        const action = intent.kind === "decline" || intent.kind === "reject" ? { kind: intent.kind, reason } : intent;
        try { submit(normalizeCompanyMergeAction(action)); }
        catch (cause) { setError(errorMessage(cause)); }
      }}>
        {rejection && <>
          <div className="flex justify-end">
            <button type="button" aria-label="거절 확인 닫기" onClick={dismiss} disabled={pending} className="inline-flex size-8 items-center justify-center rounded-md text-grayscale-700 disabled:opacity-40">
              <CloseIcon className="size-6" aria-hidden />
            </button>
          </div>
          <Image src="/icon/24dp/no.svg" width={80} height={80} alt="" className="mx-auto mb-4" />
        </>}
        <div className={rejection ? "text-center" : undefined}>
          <h2 className="type-heading-7 text-grayscale-800" id="merge-dialog-title">{title}</h2>
          <p className={rejection ? "mt-2 break-keep text-balance type-body-3 text-grayscale-700" : "mt-2 type-body-3 text-grayscale-700"}
            id="merge-dialog-description">{description}</p>
        </div>
        {hasReason && <div className={rejection ? "mt-[30px]" : "mt-5"}>
          <label className="type-body-2 text-grayscale-800" htmlFor="merge-decline-reason">거절 사유</label>
          <textarea id="merge-decline-reason" aria-invalid={error !== null} aria-describedby={reasonDescription}
            className={`mt-2 block w-full resize-y rounded-lg border border-grayscale-200 p-3 type-body-3 placeholder:text-grayscale-500 focus-visible:outline-primary ${rejection ? "min-h-[150px]" : "min-h-28"}`}
            placeholder={rejection ? "원본 회사에 전달할 거절 사유를 적어 주세요." : undefined} value={reason}
            onChange={event => { setReason(event.target.value); setError(null); }} required maxLength={companyMergeRejectionReasonLimit} disabled={pending} />
          {rejection && <p id="merge-reason-count" className="mt-4 text-right type-body-7 text-grayscale-600">{reason.length}/{companyMergeRejectionReasonLimit}</p>}
        </div>}
        {error && <p role="alert" id="merge-decline-error" className="mt-2 type-body-7 text-danger">{error}</p>}
        {rejection ? <div className="mt-12 grid grid-cols-2 gap-2">
          <Button type="submit" variant="danger" size="xxl" className="w-full! min-w-0" disabled={pending || reason.length === 0}>
            {pending ? "처리 중…" : label}
          </Button>
          <Button size="xxl" className="w-full! min-w-0" disabled={pending} onClick={dismiss}>닫기</Button>
        </div> : <div className="mt-6 flex flex-wrap justify-end gap-2">
          {intent.kind !== "eligibility" && <Button disabled={pending} onClick={dismiss} variant="gray">돌아가기</Button>}
          <Button type="submit" disabled={pending}>{pending ? "처리하고 있어요…" : label}</Button>
        </div>}
      </form>
    </dialog>
  );
}
