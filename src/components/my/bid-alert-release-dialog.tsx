"use client";

import Image from "next/image";
import { useId, useLayoutEffect, useRef } from "react";

import { CloseIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import type { BidAlertRelease } from "@/data/bid-alerts/client";

export function BidAlertReleaseDialog({ release, pending, onCancel, onConfirm }: {
  release: BidAlertRelease;
  pending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const keepRef = useRef<HTMLButtonElement>(null);
  const descriptionId = useId();
  const all = release.scope === "ALL";
  const title = all ? "모든 공고 알림을 해제할까요?" : "공고 알림을 해제할까요?";
  const scope = all ? "다른 분류와 화면에 표시되지 않은 공고까지 이 계정의 모든 공고 알림을 해제해요."
    : `선택한 공고 ${release.bidNoticeIds.length.toLocaleString("ko-KR")}건의 알림을 해제해요.`;

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    keepRef.current?.focus();
    return () => dialog?.close();
  }, []);

  return (
    <dialog ref={dialogRef} aria-label={title} aria-describedby={descriptionId} aria-busy={pending}
      onCancel={event => { event.preventDefault(); if (!pending) onCancel(); }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-[420px] overflow-y-auto rounded-[20px] border border-grayscale-200 bg-white p-6 text-grayscale-800 backdrop:bg-grayscale-900/35">
      <div className="flex justify-end">
        <button type="button" aria-label="닫기" disabled={pending} onClick={onCancel}
          className="grid size-8 place-items-center rounded-md text-grayscale-700 hover:bg-grayscale-50 disabled:opacity-40">
          <CloseIcon aria-hidden className="size-6" />
        </button>
      </div>
      <div className="flex flex-col items-center gap-4 py-2 text-center">
        <Image alt="" src="/icon/24dp/alarm_none_cancel.svg" width={64} height={64} />
        <h2 className="type-heading-7">{title}</h2>
        <p id={descriptionId} className="type-body-3 text-grayscale-600">
          {scope} 앞으로 정정, 마감, 개찰 완료 소식을 받지 않게 돼요.
        </p>
      </div>
      <div className="mt-8 flex gap-2">
        <Button className="h-16 min-w-0 flex-1" variant="gray" type="button" disabled={pending} onClick={onConfirm}>
          {pending ? "해제 중…" : "해제하기"}
        </Button>
        <Button className="h-16 min-w-0 flex-1" ref={keepRef} type="button" disabled={pending} onClick={onCancel}>
          유지하기
        </Button>
      </div>
    </dialog>
  );
}
