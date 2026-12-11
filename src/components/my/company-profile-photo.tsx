"use client";

import Image from "next/image";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { showToast } from "@/components/ui/toast";
import type { AuthAccess } from "@/data/shared/http";
import { createCompanyProfilePhotoController, initialCompanyPhotoView } from "@/features/company/company-profile-photo";

type PhotoProps = AuthAccess & {
  companyId: number;
  scope: string;
  readScope: () => string | null;
  onAccessLost: (status: "unauthorized" | "denied") => void;
  onInteractionChange: (owner: symbol, busy: boolean) => void;
  children: ReactNode;
};

function Photo({ image, onError }: { image: Blob; onError: () => void }) {
  const ref = useRef<HTMLImageElement>(null);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const url = URL.createObjectURL(image);
    node.src = url;
    return () => { node.removeAttribute("src"); URL.revokeObjectURL(url); };
  }, [image]);

  // The browser displays a scoped Blob only, never the signed address or a Next image proxy URL.
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} alt="회사 프로필 사진" width={80} height={80} className="size-20 shrink-0 rounded-full object-cover" onError={onError} />;
}

export function CompanyProfilePhoto({ companyId, scope, readScope, getAccessToken, refresh, getAccountKey, onAccessLost, onInteractionChange, children }: PhotoProps) {
  const id = useId();
  const [owner] = useState(() => Symbol());
  const input = useRef<HTMLInputElement>(null);
  const chooseButton = useRef<HTMLButtonElement>(null);
  const actionButton = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  const [view, setView] = useState(initialCompanyPhotoView);
  const [controller] = useState(() => createCompanyProfilePhotoController({
    companyId, access: { getAccessToken, refresh, getAccountKey },
    isCurrent: () => readScope() === scope,
    onChange: setView, onAccessLost, onSaved: () => showToast("프로필 사진을 변경했어요!"),
  }));

  useEffect(() => {
    controller.activate();
    void controller.load();
    const fileInput = input.current;
    const canceled = () => onInteractionChange(owner, false);
    const leave = () => { controller.dispose(); onInteractionChange(owner, false); };
    fileInput?.addEventListener("cancel", canceled);
    window.addEventListener("pagehide", leave);
    return () => {
      leave();
      fileInput?.removeEventListener("cancel", canceled);
      window.removeEventListener("pagehide", leave);
    };
  }, [controller, onInteractionChange, owner]);

  useEffect(() => {
    if (!view.pending && restoreFocus.current) {
      restoreFocus.current = false;
      (chooseButton.current ?? actionButton.current)?.focus();
    }
  }, [view.pending]);

  function run(action: () => Promise<void> | undefined) {
    restoreFocus.current = true;
    onInteractionChange(owner, true);
    const result = action();
    if (!result) {
      restoreFocus.current = false;
      onInteractionChange(owner, false);
      return;
    }
    void result.finally(() => onInteractionChange(owner, false));
  }

  const action = view.notice?.action;
  const canChoose = view.canEdit && !view.notice?.requireRead && action !== "confirm";
  return <div className="mt-8 px-2">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex min-w-0 items-center gap-5">
        {view.image ? <Photo image={view.image} onError={() => controller.imageFailed(view.image!)} />
          : <Image alt="" className="shrink-0 rounded-full bg-grayscale-50 p-2" height={80} src="/icon/24dp/ceo.svg" width={80} />}
        {children}
      </div>
      <input ref={input} type="file" hidden aria-label="회사 프로필 사진 파일" accept="image/jpeg,image/png,.jpg,.jpeg,.png"
        onChange={event => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) run(() => controller.save(file));
          else onInteractionChange(owner, false);
        }} />
      {canChoose && <div className="flex flex-col items-start gap-1 sm:items-end">
        <Button ref={chooseButton} className="min-h-12 px-[18px]" type="button" variant="tertiary" disabled={view.pending !== null}
          aria-describedby={id} onClick={() => { onInteractionChange(owner, true); input.current?.click(); }}>
          사진 바꾸기
        </Button>
        <p id={id} className="type-body-7 text-grayscale-600">JPG, PNG · 최대 5MB</p>
      </div>}
    </div>
    {view.pending === "write" && <p role="status" className="mt-2 type-body-7 text-grayscale-600">사진을 바꾸고 있어요.</p>}
    {view.notice && <div className="mt-2 flex flex-wrap items-center gap-2">
      <p className="type-body-7 text-grayscale-700" role="alert">{view.notice.text}</p>
      {action && <Button ref={actionButton} type="button" size="xs" variant="outline" disabled={view.pending !== null} onClick={() => run(controller.retry)}>
        {action === "read" ? "현재 사진 확인" : action === "confirm" ? "사진 저장 다시 시도" : "업로드 다시 시도"}
      </Button>}
      {action === "confirm" && <Button type="button" size="xs" variant="tertiary" onClick={() => run(controller.load)}>현재 사진 확인</Button>}
    </div>}
  </div>;
}
