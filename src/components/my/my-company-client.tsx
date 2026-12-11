"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { StrokeLeftArrowIcon } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import { showToast } from "@/components/ui/toast";
import { ApiError, errorMessage } from "@/data/shared/errors";
import type { AuthAccess } from "@/data/shared/http";
import { useAuthSession } from "@/features/auth/session";
import { createMembershipCancellationController } from "@/features/company/membership-cancellation";
import {
  cancelMembershipRequest,
  getMyCompanyOverview,
  type CompanyBasicProfile,
  type MyMembershipRequest as MembershipRequest,
} from "@/data/company/client";

import { MySideMenu } from "./my-side-menu";
import { MembershipCancellationDialog } from "./membership-cancellation-dialog";
import { CompanyProfileSections } from "./company-profile-sections";
import { CompanyProfilePhoto } from "./company-profile-photo";

type CompanyView = "overview" | "start";
type LoadState =
  | { status: "loading" }
  | { status: "empty" }
  | { status: "pending" | "terminated" | "approved-stale"; request: MembershipRequest }
  | { status: "connected"; profile: CompanyBasicProfile }
  | { status: "denied" }
  | { status: "unauthorized" }
  | { status: "error"; message: string };

export function MyCompanyClient({ view }: { view: CompanyView }) {
  const { state, subscribe, getSnapshot, getAccessToken, refresh, getAccountKey, getSessionEpoch } = useAuthSession();
  const readScope = useCallback(() => {
    const account = getAccountKey();
    const snapshot = getSnapshot();
    if (account === null || snapshot.status !== "authenticated") return null;
    return `${account}:${getSessionEpoch()}:${snapshot.authentication.companyContext?.companyId ?? ""}`;
  }, [getAccountKey, getSessionEpoch, getSnapshot]);
  const scope = useSyncExternalStore(subscribe, readScope, () => null);

  if (state.status === "authenticated") {
    return (
      <AuthenticatedMyCompany
        getAccessToken={getAccessToken}
        getAccountKey={getAccountKey}
        key={`${state.authentication.account.id}:${view}`}
        refresh={refresh}
        readScope={readScope}
        scope={scope}
        view={view}
      />
    );
  }

  if (state.status === "anonymous") {
    const next = view === "start" ? "/my/company/start" : "/my/company";
    return (
      <section className="grid flex-1 place-items-center px-4 py-20 text-center">
        <div className="flex max-w-[420px] flex-col items-center gap-5">
          <h1 className="type-heading-7 text-grayscale-800">나의 회사 정보를 확인해 보세요</h1>
          <p className="type-body-3 text-grayscale-600">로그인하면 연결된 회사와 소속 신청 상태를 확인할 수 있어요.</p>
          <ButtonLink href={`/auth?mode=login&next=${encodeURIComponent(next)}`}>로그인하고 돌아오기</ButtonLink>
        </div>
      </section>
    );
  }

  return (
    <section aria-live="polite" className="grid flex-1 place-items-center px-4 py-20 text-center">
      <div className="flex flex-col items-center gap-4">
        <p className="type-body-3 text-grayscale-600" role={state.status === "error" ? "alert" : "status"}>
          {state.status === "error" ? "로그인 상태를 확인하지 못했어요." : "로그인 상태를 확인하고 있어요."}
        </p>
        {state.status === "error" && <Button onClick={() => void refresh().catch(() => undefined)} variant="outline">다시 시도하기</Button>}
      </div>
    </section>
  );
}

function AuthenticatedMyCompany({ getAccessToken, refresh, getAccountKey, view, readScope, scope }: AuthAccess & {
  view: CompanyView;
  readScope: () => string | null;
  scope: string | null;
}) {
  const router = useRouter();
  const [previousScope, setPreviousScope] = useState(scope);
  const [result, setResult] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [selection, setSelection] = useState<MembershipRequest | null>(null);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const cancellation = useRef<ReturnType<typeof createMembershipCancellationController> | null>(null);
  const content = useRef<HTMLElement>(null);
  const focusResult = useRef(false);
  const photoInteraction = useRef<symbol | null>(null);

  if (previousScope !== scope) {
    setPreviousScope(scope);
    setResult({ status: "loading" });
    setSelection(null);
    setPending(false);
    setNotice(null);
  }

  useEffect(() => {
    if (focusResult.current) { content.current?.focus(); focusResult.current = false; }
  }, [result]);

  useEffect(() => {
    if (scope === null) return;
    const controller = new AbortController();
    const access = { getAccessToken, refresh, getAccountKey };
    const actions = createMembershipCancellationController({
      getAccountKey,
      cancel: (requestId, version) => cancelMembershipRequest(access, requestId, version),
      load: (signal) => getMyCompanyOverview({ ...access, refresh: () => refresh({ preserveOnError: true }) }, signal),
      onPending: setPending,
      onCommitted: ({ request, sessionWarning }) => {
        focusResult.current = true;
        setSelection(null);
        setResult({ status: "terminated", request });
        setNotice(sessionWarning ?? null);
        showToast("성공적으로 통합 요청을 취소했어요!");
        if (view === "start") router.replace("/my/company");
      },
      onOverview: setResult,
      onError: (message, error) => {
        focusResult.current = true;
        setSelection(null);
        setResult(error instanceof ApiError && error.status === 401 ? { status: "unauthorized" } : { status: "error", message });
      },
      onNotice: setNotice,
    });
    cancellation.current = actions;

    async function load() {
      try {
        const overview = await getMyCompanyOverview(access, controller.signal);
        if (!controller.signal.aborted && scope === readScope()) setResult(overview);
      } catch (error) {
        if (controller.signal.aborted || scope !== readScope()) return;
        if (error instanceof ApiError && error.status === 401) setResult({ status: "unauthorized" });
        else if (error instanceof ApiError && error.status === 403) setResult({ status: "denied" });
        else setResult({ status: "error", message: errorMessage(error) });
      }
    }

    void load();
    return () => { controller.abort(); actions.dispose(); cancellation.current = null; };
  }, [attempt, getAccessToken, refresh, getAccountKey, router, view, readScope, scope]);

  const retry = useCallback(() => {
    cancellation.current?.dispose();
    setPending(false);
    setSelection(null);
    setNotice(null);
    setResult({ status: "loading" });
    setAttempt((current) => current + 1);
  }, []);

  const onPhotoInteractionChange = useCallback((owner: symbol, busy: boolean) => {
    if (busy) photoInteraction.current = owner;
    else if (photoInteraction.current === owner) photoInteraction.current = null;
  }, []);
  const handleReturn = useCallback(() => { if (!photoInteraction.current) retry(); }, [retry]);

  const handleAccessLost = useCallback((status: "unauthorized" | "denied") => {
    setResult({ status });
  }, []);

  if (view === "start" && (result.status === "empty" || result.status === "terminated")) {
    return <StartChoices previousRequest={result.status === "terminated" ? result.request : null} />;
  }

  return (
    <div className="mx-auto flex w-full max-w-[1668px] flex-1 flex-col gap-6 px-4 pb-24 pt-[30px] sm:px-6 lg:flex-row xl:px-0">
      <MySideMenu value="company" />
      <section className="min-w-0 w-full max-w-[1180px] focus:outline-none" id="my-company-content" ref={content} tabIndex={-1}>
        {notice && <div className="mb-4 rounded-xl bg-grayscale-50 p-4 type-body-3 text-grayscale-700" role="status"><p>{notice}</p><Button className="mt-3" disabled={pending} onClick={retry} variant="outline">다시 확인하기</Button></div>}
        {result.status === "loading" && <StatusMessage message="회사 정보를 확인하고 있어요." />}
        {result.status === "error" && <StatusMessage message={result.message} onRetry={retry} />}
        {result.status === "denied" && <StatusMessage message="회사 정보를 볼 권한이 없어요. 회사 관리자에게 권한을 확인해 주세요." onRetry={retry} />}
        {result.status === "unauthorized" && <div className="grid min-h-[520px] place-items-center text-center"><div><p className="mb-5 type-body-3 text-grayscale-600" role="alert">로그인이 필요해요. 다시 로그인한 뒤 신청 상태를 확인해 주세요.</p><ButtonLink href={`/auth?mode=login&next=${encodeURIComponent(view === "start" ? "/my/company/start" : "/my/company")}`}>로그인하기</ButtonLink></div></div>}
        {result.status === "empty" && <EmptyCompany />}
        {result.status === "pending" && <PendingRequest onCancel={() => setSelection(structuredClone(result.request))} pending={pending} request={result.request} />}
        {result.status === "terminated" && (result.request.status === "CANCELED" ? <EmptyCompany /> : <TerminatedRequest request={result.request} />)}
        {result.status === "approved-stale" && (
          <StatusMessage message="소속 신청은 승인됐지만 회사 연결이 아직 반영되지 않았어요. 잠시 후 다시 확인해 주세요." onRetry={retry} />
        )}
        {result.status === "connected" && (
          <>
            <ConnectedCompany profile={result.profile} photo={scope !== null && view === "overview" ? {
              scope, readScope, getAccessToken, refresh, getAccountKey, onAccessLost: handleAccessLost, onInteractionChange: onPhotoInteractionChange,
            } : null} />
            {scope !== null && view === "overview" && <CompanyProfileSections
              key={result.profile.companyId}
              companyId={result.profile.companyId}
              getAccessToken={getAccessToken}
              getAccountKey={getAccountKey}
              onAccessLost={handleAccessLost}
              onReturn={handleReturn}
              readScope={readScope}
              refresh={refresh}
              scope={scope}
            />}
          </>
        )}
      </section>
      <MembershipCancellationDialog
        onClose={() => setSelection(null)}
        onConfirm={() => { if (selection) void cancellation.current?.submit(selection); }}
        open={selection !== null}
        pending={pending}
      />
    </div>
  );
}

function StatusMessage({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <section aria-live="polite" className="grid min-h-[520px] place-items-center text-center">
      <div className="flex max-w-[420px] flex-col items-center gap-5">
        <p className="type-body-3 text-grayscale-600" role={onRetry ? "alert" : "status"}>{message}</p>
        {onRetry && <Button onClick={onRetry} variant="outline">다시 시도하기</Button>}
      </div>
    </section>
  );
}

function EmptyCompany() {
  return (
    <section className="grid min-h-[640px] place-items-center text-center" aria-labelledby="empty-company-title">
      <div className="flex max-w-[369px] flex-col items-center gap-4">
        <div aria-hidden className="relative size-20">
          <Image className="absolute left-1 top-1" height={64} src="/icon/24dp/company.svg" width={64} alt="" />
          <Image className="absolute bottom-1 right-0" height={40} src="/icon/24dp/search_color.svg" width={40} alt="" />
        </div>
        <div className="mt-1 flex flex-col gap-2">
          <h1 className="type-heading-7 text-grayscale-800" id="empty-company-title">우리 회사에 딱 맞는 입찰공고,<br />놓치지 않도록 챙겨드릴게요!</h1>
          <p className="type-body-3 text-grayscale-600">회사 등록부터 통합까지<br />바로 시작해보세요.</p>
        </div>
        <ButtonLink className="mt-8" href="/my/company/start" size="lg">우리 회사 등록 · 통합하기</ButtonLink>
      </div>
    </section>
  );
}

function StartChoices({ previousRequest }: { previousRequest: MembershipRequest | null }) {
  const statusText = previousRequest?.status === "REJECTED"
    ? "이전 소속 신청이 거절됐어요. 다른 회사를 선택할 수 있어요."
    : previousRequest?.status === "CANCELED"
      ? "이전 소속 신청이 취소됐어요. 다시 시작할 수 있어요."
      : null;

  return (
    <section className="mx-auto w-full max-w-[626px] flex-1 px-4 pb-24 pt-24 sm:pt-36">
      <Link className="mb-8 inline-flex items-center gap-2 type-body-3 text-grayscale-600 hover:text-grayscale-800 focus-visible:outline-2 focus-visible:outline-primary-400" href="/my/company">
        <StrokeLeftArrowIcon aria-hidden className="size-4" /> 뒤로가기
      </Link>
      <h1 className="type-heading-5 text-grayscale-800">반가워요!<br />메이트를 어떻게 시작할까요?</h1>
      {statusText && <p className="mt-4 rounded-xl bg-grayscale-50 p-4 type-body-3 text-grayscale-700" role="status">{statusText}</p>}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link className="flex min-h-[272px] flex-col items-center justify-center gap-4 rounded-3xl bg-grayscale-50 p-6 text-center transition-colors hover:bg-grayscale-100 focus-visible:outline-2 focus-visible:outline-primary-400 sm:p-8" href="/auth/company/register?from=settings">
          <span className="rounded-md bg-primary-100 px-2 py-1 type-body-7 text-primary">메이트 추천</span>
          <Image alt="" height={80} src="/icon/24dp/company.svg" width={80} />
          <span className="flex flex-col gap-2">
            <strong className="type-heading-9 text-grayscale-800">우리 회사 등록하기</strong>
            <span className="type-body-3 text-grayscale-600">우리 회사를 등록하고<br />메이트 서비스를 사용해요!</span>
          </span>
        </Link>
        <Link className="flex min-h-[272px] flex-col items-center justify-center gap-4 rounded-3xl bg-grayscale-50 p-6 text-center transition-colors hover:bg-grayscale-100 focus-visible:outline-2 focus-visible:outline-primary-400 sm:p-8" href="/auth/company/search?from=settings">
          <span aria-hidden className="invisible rounded-md px-2 py-1 type-body-7">메이트 추천</span>
          <Image alt="" height={80} src="/icon/24dp/search_color.svg" width={80} />
          <span className="flex flex-col gap-2">
            <strong className="type-heading-9 text-grayscale-800">기존 회사 찾기</strong>
            <span className="type-body-3 text-grayscale-600">이미 메이트에 등록된 회사를<br />찾고 통합 요청해요!</span>
          </span>
        </Link>
      </div>
    </section>
  );
}

function VerificationBadge({ status }: { status: "LEGACY" | "UNVERIFIED" | "VERIFIED" }) {
  const label = status === "VERIFIED" ? "인증" : status === "UNVERIFIED" ? "미인증" : "기존 등록";
  return <span className={`rounded-md px-2 py-1 type-body-7 ${status === "VERIFIED" ? "bg-[#eeffeb] text-success" : "bg-grayscale-100 text-grayscale-700"}`}>{label}</span>;
}

function InfoField({ label, value }: { label: string; value: string | number | null | undefined }) {
  return (
    <div className="min-w-0">
      <dt className="type-body-7 text-grayscale-600">{label}</dt>
      <dd className="mt-1 break-words type-body-2 text-grayscale-800">{value === null || value === undefined || value === "" ? "정보 없음" : value}</dd>
    </div>
  );
}

function formatDate(value: string): string | null {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

function RequestCompanyCard({ request, statusLabel }: { request: MembershipRequest; statusLabel: string }) {
  const position = request.requestedRepresentative ? "대표자로 신청" : request.requestedPositionName || request.proposedPositionName;
  return (
    <div className="rounded-2xl border border-grayscale-200 p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-4">
          <Image alt="" className="shrink-0" height={48} src="/icon/24dp/company.svg" width={48} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="break-words type-heading-9 text-grayscale-800">{request.company.companyName || "회사명 정보 없음"}</h2>
              <VerificationBadge status={request.company.verificationStatus} />
            </div>
            <p className="mt-1 break-words type-body-7 text-grayscale-600">{[request.company.businessNumber, request.company.baseAddress].filter(Boolean).join(" · ") || "회사 기본 정보 없음"}</p>
          </div>
        </div>
        <span className="shrink-0 rounded-md bg-[#fff9ef] px-2 py-1 type-body-7 text-warning">{statusLabel}</span>
      </div>
      <dl className="mt-6 grid gap-4 rounded-2xl bg-grayscale-50 p-4 sm:grid-cols-2">
        <InfoField label="신청일" value={formatDate(request.createdAt)} />
        <InfoField label="신청 직급" value={position} />
      </dl>
    </div>
  );
}

function PendingRequest({ request, pending, onCancel }: { request: MembershipRequest; pending: boolean; onCancel: () => void }) {
  return (
    <section className="mx-auto max-w-[592px] py-16 sm:py-24" aria-labelledby="pending-request-title">
      <h1 className="mb-6 type-heading-7 text-grayscale-800" id="pending-request-title">관리자가 통합 요청을<br />확인하고 있어요!</h1>
      <RequestCompanyCard request={request} statusLabel="검토 중" />
      <p className="mt-5 type-body-7 text-grayscale-600">신청 결과가 반영되면 이 화면에서 확인할 수 있어요.</p>
      <Button className="mt-6 w-full" disabled={pending} onClick={onCancel} size="xxl" variant="gray">통합 요청 취소하기</Button>
      {pending && <p className="mt-3 type-body-7 text-grayscale-600" role="status">통합 요청을 취소하고 있어요.</p>}
    </section>
  );
}

function TerminatedRequest({ request }: { request: MembershipRequest }) {
  const rejected = request.status === "REJECTED";
  return (
    <section className="mx-auto max-w-[592px] py-16 sm:py-24" aria-labelledby="terminated-request-title">
      <h1 className="mb-6 type-heading-7 text-grayscale-800" id="terminated-request-title">{rejected ? "소속 신청이 거절됐어요." : "소속 신청이 취소됐어요."}</h1>
      <RequestCompanyCard request={request} statusLabel={rejected ? "거절" : "취소"} />
      {rejected && request.rejectionReason && <p className="mt-4 rounded-2xl bg-grayscale-50 p-4 type-body-3 text-grayscale-700">거절 사유: {request.rejectionReason}</p>}
      <ButtonLink className="mt-6" href="/my/company/start" size="lg">다른 회사 선택하기</ButtonLink>
    </section>
  );
}

function ConnectedCompany({ profile, photo }: {
  profile: CompanyBasicProfile;
  photo: Omit<React.ComponentProps<typeof CompanyProfilePhoto>, "children" | "companyId"> | null;
}) {
  const address = [profile.address?.baseAddress, profile.address?.detailAddress].filter(Boolean).join(" ");
  const identity = <div className="min-w-0">
    <h2 className="break-words type-heading-5 text-grayscale-800">{profile.companyName || "회사명 정보 없음"}</h2>
    <div className="mt-2"><VerificationBadge status={profile.verificationStatus} /></div>
  </div>;
  return (
    <section aria-labelledby="connected-company-title" className="pt-2">
      <div className="p-2">
        <h1 className="type-heading-1 text-grayscale-900" id="connected-company-title">우리 회사 정보를 확인해 보세요!</h1>
        <p className="mt-2.5 type-heading-10 text-grayscale-600">연결된 회사의 기본 정보를 확인할 수 있어요.</p>
      </div>
      {photo ? <CompanyProfilePhoto key={photo.scope} companyId={profile.companyId} {...photo}>{identity}</CompanyProfilePhoto>
        : <div className="mt-8 flex flex-wrap items-center gap-5 px-2">
          <Image alt="" className="rounded-full bg-grayscale-50 p-2" height={80} src="/icon/24dp/ceo.svg" width={80} />
          {identity}
        </div>}
      <dl className="mt-6 grid gap-x-6 gap-y-6 rounded-2xl bg-basic-white p-6 sm:grid-cols-2 lg:grid-cols-3">
        <InfoField label="대표자명" value={profile.representativeName} />
        <InfoField label="사업자등록번호" value={profile.businessNumber} />
        <InfoField label="주력업종" value={profile.primaryIndustries.map(industry => industry.name).join(", ")} />
        <InfoField label="주소" value={address} />
        <InfoField label="전화번호" value={profile.telephoneNumber} />
        <InfoField label="설립 연도" value={profile.establishedYear == null ? null : `${profile.establishedYear}년`} />
      </dl>
    </section>
  );
}
