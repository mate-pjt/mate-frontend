"use client";

import { useEffect, useRef, useState } from "react";

import { CorrectionPopup } from "@/components/ui/popup";
import { bidDetailHref } from "@/lib/bid-detail-url";
import type { BidCorrectionRound, DetailSection } from "@/types/bid-detail";

type HistoryResult = DetailSection<readonly BidCorrectionRound[]>;

function roundLabel(round: string) {
  return round.trim() ? `차수 ${round}` : "차수 미확인";
}

export function BidCorrectionHistory({
  initial,
  reload,
}: {
  initial: HistoryResult;
  reload: () => Promise<HistoryResult>;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pendingRead = useRef<object | null>(null);
  const leavingForRound = useRef(false);
  const [history, setHistory] = useState(initial);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);
  const [navigating, setNavigating] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    function reloadRestoredDetail(event: PageTransitionEvent) {
      if (event.persisted && leavingForRound.current) window.location.reload();
    }
    window.addEventListener("pageshow", reloadRestoredDetail);
    return () => {
      window.removeEventListener("pageshow", reloadRestoredDetail);
      pendingRead.current = null;
      dialog?.close();
    };
  }, []);

  const rounds = history.data ?? [];
  const currentRound = rounds.find(round => round.current);
  const activeId = selectedId ?? currentRound?.id ?? null;
  const viewingOlderRound = currentRound && rounds[0]?.id !== currentRound.id;

  function openHistory() {
    setSelectedId(null);
    dialogRef.current?.showModal();
  }

  function closeHistory() {
    pendingRead.current = null;
    setRetrying(false);
    dialogRef.current?.close();
  }

  async function retry() {
    if (pendingRead.current || !dialogRef.current?.open) return;

    const request = {};
    pendingRead.current = request;
    setRetrying(true);
    try {
      const result = await reload();
      if (pendingRead.current === request) setHistory(result);
    } catch {
      if (pendingRead.current === request) setHistory({ status: "error", data: null });
    } finally {
      if (pendingRead.current === request) {
        pendingRead.current = null;
        setRetrying(false);
      }
    }
  }

  function confirmSelection() {
    const target = rounds.find(round => round.id === activeId && !round.current);
    if (!target || !dialogRef.current?.open) return;

    leavingForRound.current = true;
    setNavigating(true);
    closeHistory();
    window.location.assign(bidDetailHref(target.id));
  }

  let statusMessage: React.ReactNode;
  if (retrying) {
    statusMessage = <p role="status">공개 차수를 다시 확인하고 있어요.</p>;
  } else if (history.status === "error") {
    statusMessage = (
      <>
        <p role="alert">공고 정정 이력을 불러오지 못했어요.</p>
        <button className="mt-2 rounded-md bg-white px-3 py-2 font-semibold text-primary-500 hover:bg-primary-100" onClick={retry} type="button">
          다시 시도
        </button>
      </>
    );
  } else if (rounds.length < 2) {
    statusMessage = <p>{currentRound ? "현재 차수 외에 확인할 수 있는 공개 공고가 없어요." : "확인할 수 있는 공개 공고 차수가 없어요."}</p>;
  }

  return (
    <section aria-label="공고 차수" className="rounded-xl bg-white p-5 shadow-[0_0_12px_var(--grayscale-100)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold text-grayscale-800 type-body-6">
          {rounds.length > 1 ? `공개된 공고 차수 ${rounds.length}건` : "공개 공고 차수"}
        </p>
        <button
          aria-haspopup="dialog"
          className="rounded-md bg-grayscale-100 px-3 py-2 font-semibold text-grayscale-700 hover:bg-grayscale-200 type-body-7"
          disabled={navigating}
          onClick={openHistory}
          type="button"
        >
          공고 정정 이력 보기
        </button>
      </div>
      {viewingOlderRound && (
        <p className="mt-2 text-grayscale-700 type-body-7">현재 {roundLabel(currentRound.sourceKey.round)} 공고를 보고 있어요.</p>
      )}
      <dialog
        aria-label="공고 정정 이력"
        className="m-auto max-h-[calc(100dvh-32px)] max-w-[calc(100vw-32px)] overflow-y-auto rounded-[20px] bg-transparent p-0 text-inherit backdrop:bg-black/40"
        onCancel={(event) => {
          event.preventDefault();
          closeHistory();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeHistory();
        }}
        ref={dialogRef}
      >
        <CorrectionPopup
          className="max-w-full"
          confirmDisabled={retrying || activeId === currentRound?.id}
          items={rounds.map(round => ({
            id: round.id,
            current: round.current,
            title: roundLabel(round.sourceKey.round),
            date: round.changedOn ? `변경일 ${round.changedOn}` : round.publishedOn ? `공고일 ${round.publishedOn}` : "날짜 미확인",
          }))}
          onCancel={closeHistory}
          onClose={closeHistory}
          onConfirm={confirmSelection}
          onSelectItem={setSelectedId}
          selectedId={activeId}
          statusMessage={statusMessage}
        />
      </dialog>
    </section>
  );
}
