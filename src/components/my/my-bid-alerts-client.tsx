"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

import { Button, ButtonLink } from "@/components/ui/button";
import { BidCard } from "@/components/ui/card";
import { CheckboxCircle } from "@/components/ui/checkbox";
import { Pagination } from "@/components/ui/pagination";
import { showToast } from "@/components/ui/toast";
import { getBidAlertList, releaseBidAlerts, type BidAlertCategory, type BidAlertCounts, type BidAlertListItem, type BidAlertListPage, type BidAlertListQuery, type BidAlertRelease, type BidAlertReleaseResult, type ReadBidAlertCardDetails } from "@/data/bid-alerts/client";
import type { BidNoticeCardDetails } from "@/data/bids/contracts";
import { ApiError } from "@/data/shared/errors";
import { useAuthSession } from "@/features/auth/session";
import { bidAlertListPath } from "@/features/bids/bid-alert-list";
import { bidDetailHref } from "@/lib/bid-detail-url";

import { BidAlertReleaseDialog } from "./bid-alert-release-dialog";
import { MySideMenu } from "./my-side-menu";

const title = "놓치고 있는 공고의 소식이 있을까요?";
const tabs: readonly { category: BidAlertCategory | null; label: string; icon: string; count: keyof BidAlertCounts }[] = [
  { category: null, label: "전체", icon: "bid_all", count: "total" },
  { category: "GENERAL", label: "일반", icon: "bid_ing", count: "general" },
  { category: "CORRECTED", label: "정정", icon: "fix", count: "corrected" },
  { category: "CLOSED", label: "마감", icon: "siren", count: "closed" },
  { category: "RESULT_COMPLETED", label: "개찰 완료", icon: "gold_trophy", count: "resultCompleted" },
];
const statusLabels = { NORMAL: null, MODIFIED: "정정 공고", CANCELLED: "취소 공고", REBID: "재입찰" } as const;
const progressLabels = { UPCOMING: "입찰 예정", OPEN: "진행 중", CLOSED: "마감", RESULT_AVAILABLE: "개찰 완료", CANCELLED: "취소" } as const;
const bidTypes = { construction: ["공사", "primary"], service: ["용역", "success"], goods: ["물품", "warning"] } as const;
const dateFormat = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" });
const dateTimeFormat = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });

type Props = { query: BidAlertListQuery; readCardDetailsAction: ReadBidAlertCardDetails };
type ReadyView = { status: "ready"; page: BidAlertListPage; details: ReadonlyMap<string, BidNoticeCardDetails>; detailsLoading: boolean };
type View = ReadyView |
  { status: "error" | "unauthorized" | "denied" };
type ReleaseOutcome =
  | { status: "confirmed"; result: BidAlertReleaseResult }
  | { status: "uncertain" | "unauthorized" | "denied" };

function currentLocation() {
  return window.location.pathname + window.location.search;
}

export function MyBidAlertsClient(props: Props) {
  const { state, subscribe, getAccountKey, getSessionEpoch, refresh } = useAuthSession();
  const account = useSyncExternalStore(subscribe, getAccountKey, () => null);
  const sidebarNavigation = useRef(0);
  const getSidebarNavigation = useCallback(() => sidebarNavigation.current, []);
  if (state.status === "authenticated") {
    return (
      <div className="mx-auto flex w-full max-w-[1668px] flex-1 flex-col gap-6 px-4 pb-24 pt-[30px] sm:px-6 lg:flex-row xl:px-0">
        <MySideMenu key={state.authentication.account.id} value="bid-alerts"
          onNavigate={() => { sidebarNavigation.current += 1; }} />
        <section aria-labelledby="bid-alert-list-title" className="min-w-0 w-full max-w-[1180px]">
          {account !== null ? <AuthenticatedBidAlerts key={`${account}:${getSessionEpoch()}`} {...props} getSidebarNavigation={getSidebarNavigation} /> : (
            <>
              <h1 className="mb-4 type-heading-7 text-grayscale-800" id="bid-alert-list-title">알림 설정 공고</h1>
              <Message text="로그아웃하고 있어요." />
            </>
          )}
        </section>
      </div>
    );
  }

  return (
    <section className="grid flex-1 place-items-center px-4 py-20">
      <div className="w-full max-w-lg">
        <h1 className="mb-4 text-center type-heading-7 text-grayscale-800">알림 설정 공고</h1>
        {state.status === "anonymous" ? (
          <Message text="로그인하면 알림을 설정한 공고를 확인할 수 있어요."><LoginLink query={props.query} /></Message>
        ) : state.status === "error" ? (
          <Message error text="로그인 상태를 확인하지 못했어요.">
            <Button onClick={() => void refresh().catch(() => undefined)} variant="outline">다시 시도하기</Button>
          </Message>
        ) : <Message text="로그인 상태를 확인하고 있어요." />}
      </div>
    </section>
  );
}

function AuthenticatedBidAlerts({ query, readCardDetailsAction, getSidebarNavigation }: Props & {
  getSidebarNavigation: () => number;
}) {
  const { getAccountKey, getAccessToken, getSessionEpoch, refresh } = useAuthSession();
  const router = useRouter();
  const { category, page, size } = query;
  const path = bidAlertListPath(category, page);
  const [attempt, setAttempt] = useState(0);
  const requestKey = `${path}:${attempt}`;
  const [response, setResponse] = useState<{ key: string; view: View } | null>(null);
  const [releaseFeedback, setReleaseFeedback] = useState<{ path: string; outcome: ReleaseOutcome } | null>(null);
  const reconciliation = useRef<{ path: string; sidebarNavigation: number } | null>(null);
  const dismissToast = useRef<(() => void) | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const focusAfterLoad = useRef(false);
  const view = response?.key === requestKey ? response.view : null;
  const result = view?.status === "ready" ? view.page : null;
  const feedback = releaseFeedback?.path === path ? releaseFeedback.outcome : null;
  const counts = result?.counts ?? (
    (!view || view.status === "error") && feedback?.status === "confirmed" ? feedback.result.counts : undefined
  );

  useLayoutEffect(() => {
    const cancelPageCorrection = () => { reconciliation.current = null; };
    function followLink(event: MouseEvent) {
      if (!reconciliation.current || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (link instanceof HTMLAnchorElement && (!link.target || link.target === "_self") &&
        !link.hasAttribute("download") && link.href !== window.location.href) cancelPageCorrection();
    }
    window.addEventListener("popstate", cancelPageCorrection);
    document.addEventListener("click", followLink, true);
    return () => {
      cancelPageCorrection();
      dismissToast.current?.();
      window.removeEventListener("popstate", cancelPageCorrection);
      document.removeEventListener("click", followLink, true);
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const account = getAccountKey();
    const epoch = getSessionEpoch();
    const current = () => !controller.signal.aborted && account !== null && account === getAccountKey() && epoch === getSessionEpoch();
    const access = {
      getAccessToken, getAccountKey, refresh,
      assertRequestScope() {
        controller.signal.throwIfAborted();
        if (!current()) throw new ApiError(401, "ACCOUNT_CHANGED", "로그인 계정이 변경됐습니다.");
      },
    };
    function publish(view: View) {
      if (current()) setResponse({ key: requestKey, view });
    }

    async function load() {
      try {
        const value = await getBidAlertList(access, { category, page, size }, readCardDetailsAction, controller.signal);
        if (!current()) return;
        const correction = reconciliation.current;
        if (correction?.path === path && correction.sidebarNavigation === getSidebarNavigation()) {
          const lastPage = Math.max(0, value.totalPages - 1);
          if (page > lastPage) {
            const nextPath = bidAlertListPath(category, lastPage);
            reconciliation.current = { ...correction, path: nextPath };
            setReleaseFeedback(feedback => feedback?.path === path ? { ...feedback, path: nextPath } : feedback);
            router.replace(nextPath, { scroll: false });
            return;
          }
          reconciliation.current = null;
        }
        const ids = value.content.filter(item => !item.cardDetails).map(item => item.bidNoticeId);
        const details = new Map<string, BidNoticeCardDetails>();
        publish({ status: "ready", page: value, details, detailsLoading: ids.length > 0 });
        if (!ids.length) return;

        const extra = await readCardDetailsAction(ids).catch(() => null);
        publish({
          status: "ready", page: value,
          details: new Map(extra?.items.map(item => [item.id, item])),
          detailsLoading: false,
        });
      } catch (error) {
        const status = error instanceof ApiError ? error.status : 0;
        if (current() && (status === 401 || status === 403)) {
          dismissToast.current?.();
          setReleaseFeedback(null);
        }
        publish({ status: status === 401 ? "unauthorized" : status === 403 ? "denied" : "error" });
      }
    }

    void load();
    return () => controller.abort();
  }, [category, page, size, path, requestKey, getAccessToken, getAccountKey, getSessionEpoch, getSidebarNavigation, refresh, readCardDetailsAction, router]);

  useEffect(() => {
    if (view && focusAfterLoad.current) {
      focusAfterLoad.current = false;
      heading.current?.focus();
    }
  }, [view]);

  function clearReleaseFeedback() {
    reconciliation.current = null;
    dismissToast.current?.();
    dismissToast.current = null;
    setReleaseFeedback(null);
  }

  function handleRelease(outcome: ReleaseOutcome, reconcilePage = true) {
    clearReleaseFeedback();
    if (outcome.status === "denied" || outcome.status === "unauthorized") {
      setResponse({ key: requestKey, view: { status: outcome.status } });
      focusAfterLoad.current = true;
      return;
    }
    if (outcome.status === "confirmed") {
      const count = outcome.result.releasedCount;
      dismissToast.current = showToast(count ? `공고 알림 ${count.toLocaleString("ko-KR")}건을 해제했어요!` : "해제할 공고 알림이 없었어요.", {
        iconSrc: "/icon/24dp/alarm_none_cancel.svg",
      });
    }
    setReleaseFeedback({ path, outcome });
    reconciliation.current = reconcilePage ? { path, sidebarNavigation: getSidebarNavigation() } : null;
    focusAfterLoad.current = true;
    setAttempt(value => value + 1);
  }

  return (
    <>
      <header className="p-2">
        <h1 className="type-heading-1 text-grayscale-900" id="bid-alert-list-title" ref={heading} tabIndex={-1}>{title}</h1>
        <p className="mt-2.5 type-heading-10 text-grayscale-600">입찰공고 정정, 마감, 개찰 현황까지, 공고의 소식을 한곳에 모았어요!</p>
      </header>
      <nav aria-label="알림 설정 공고 분류" className="mt-8 flex flex-wrap gap-2">
        {tabs.map(tab => {
          const selected = category === tab.category;
          return (
            <Link key={tab.count} href={bidAlertListPath(tab.category)} aria-current={selected ? "page" : undefined}
              onNavigate={() => { if (bidAlertListPath(tab.category) !== path) clearReleaseFeedback(); }}
              className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-3.5 type-body-1 focus-visible:outline-2 focus-visible:outline-primary-400 ${selected ? "bg-grayscale-800 text-white" : "bg-grayscale-50 text-grayscale-800 hover:bg-grayscale-100"}`}>
              <Image src={`/icon/24dp/${tab.icon}.svg`} alt="" width={24} height={24} />
              <span>{tab.label}{counts ? ` ${counts[tab.count].toLocaleString("ko-KR")}` : ""}</span>
            </Link>
          );
        })}
      </nav>
      {view?.status !== "ready" && <div className="mb-4 mt-6 flex justify-end"><SettingsLink /></div>}
      {feedback?.status === "uncertain" && (
        <p className="my-4 rounded-xl bg-grayscale-50 px-4 py-3 type-body-2 text-grayscale-700" role="status">
          해제 결과를 확인하지 못했어요. 최신 목록을 확인한 뒤 다시 해제할 수 있어요.
        </p>
      )}
      {!view && <Message text="알림 설정 공고를 불러오고 있어요." />}
      {view?.status === "unauthorized" && <Message text="로그인이 필요해요."><LoginLink query={query} /></Message>}
      {view?.status === "denied" && <Message error text="이 계정은 알림 설정 공고를 확인할 수 없어요." />}
      {view?.status === "error" && (
        <Message error text={feedback?.status === "confirmed" ? "해제 결과는 확인했지만 최신 공고 목록을 불러오지 못했어요." : "알림 설정 공고를 불러오지 못했어요."}>
          <Button onClick={() => { focusAfterLoad.current = true; setAttempt(value => value + 1); }} variant="outline">다시 시도하기</Button>
        </Message>
      )}
      {view?.status === "ready" && (
        <AlertResults key={requestKey} view={view} readCardDetailsAction={readCardDetailsAction}
          onEdit={clearReleaseFeedback} onRelease={handleRelease} onPageChange={next => {
          clearReleaseFeedback();
          focusAfterLoad.current = true;
          router.push(bidAlertListPath(category, next - 1));
        }} />
      )}
    </>
  );
}

function SettingsLink() {
  return (
    <ButtonLink href="/my/settings/notifications" variant="gray" size="xs" className="gap-1" aria-label="알림 설정 열기">
      <Image alt="" src="/icon/24dp/setting.svg" width={16} height={16} />
      설정
    </ButtonLink>
  );
}

function AlertResults({ view, readCardDetailsAction, onPageChange, onEdit, onRelease }: {
  view: ReadyView;
  readCardDetailsAction: ReadBidAlertCardDetails;
  onPageChange: (page: number) => void;
  onEdit: () => void;
  onRelease: (outcome: ReleaseOutcome, reconcilePage?: boolean) => void;
}) {
  const { content, category, page, totalElements, totalPages } = view.page;
  const { getAccountKey, getAccessToken, getSessionEpoch, refresh } = useAuthSession();
  const [editing, setEditing] = useState(false);
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<number>>(() => new Set());
  const [confirmation, setConfirmation] = useState<BidAlertRelease | null>(null);
  const [pending, setPending] = useState(false);
  const [invalidSelection, setInvalidSelection] = useState(false);
  const flight = useRef<AbortController | null>(null);
  const submittedBeforePageHide = useRef(false);
  const editButton = useRef<HTMLButtonElement>(null);
  const selectAllButton = useRef<HTMLButtonElement>(null);
  const selected = content.filter(item => selectedIds.has(item.bidNoticeId)).map(item => item.bidNoticeId);
  const allSelected = content.length > 0 && selected.length === content.length;

  useLayoutEffect(() => () => flight.current?.abort(), []);
  useLayoutEffect(() => {
    const hide = () => {
      if (flight.current && !flight.current.signal.aborted) {
        submittedBeforePageHide.current = true;
        flight.current.abort();
      }
    };
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted && submittedBeforePageHide.current) onRelease({ status: "uncertain" });
    };
    window.addEventListener("pagehide", hide);
    window.addEventListener("pageshow", restore);
    return () => {
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("pageshow", restore);
    };
  }, [onRelease]);

  useLayoutEffect(() => {
    if (editing) selectAllButton.current?.focus();
  }, [editing]);

  function changeSelection(id: number, active: boolean) {
    setInvalidSelection(false);
    setSelectedIds(previous => {
      const next = new Set(previous);
      if (active) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function openConfirmation(release: BidAlertRelease) {
    setInvalidSelection(false);
    setConfirmation(release);
  }

  async function submitRelease() {
    if (!confirmation || flight.current) return;
    const account = getAccountKey();
    if (account === null) return;
    const epoch = getSessionEpoch();
    const location = currentLocation();
    const controller = new AbortController();
    const sameSession = () => account === getAccountKey() && epoch === getSessionEpoch();
    const current = () => !controller.signal.aborted && sameSession() && location === currentLocation();
    const access = {
      getAccountKey, getAccessToken, refresh,
      assertRequestScope() {
        controller.signal.throwIfAborted();
        if (!current()) throw new ApiError(401, "ACCOUNT_CHANGED", "알림 설정 공고의 확인 범위가 변경됐습니다.");
      },
    };
    flight.current = controller;
    setPending(true);
    window.addEventListener("popstate", () => {
      if (location === currentLocation()) return;
      controller.abort();
      if (sameSession()) onRelease({ status: "uncertain" }, false);
    }, { signal: controller.signal });
    try {
      const result = await releaseBidAlerts(access, confirmation, readCardDetailsAction, controller.signal);
      if (current()) onRelease({ status: "confirmed", result });
    } catch (error) {
      if (!current()) return;
      const status = error instanceof ApiError ? error.status : 0;
      if (status === 400) {
        setInvalidSelection(true);
        setConfirmation(null);
        setPending(false);
        flight.current = null;
      } else if (status === 401) {
        onRelease({ status: "unauthorized" });
      } else if (status === 403 || status === 404 || (status === 409 && error instanceof ApiError && error.code !== "BID_ALERT_STATE_CHANGED")) {
        onRelease({ status: "denied" });
      } else {
        onRelease({ status: "uncertain" });
      }
    } finally {
      controller.abort();
    }
  }

  const toolbar = (
    <div className="mb-4 mt-6 flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-2">
        {editing && <>
          <Button variant="outline" aria-pressed={allSelected} size="xs" className="min-h-9" ref={selectAllButton}
            onClick={() => { setSelectedIds(new Set(allSelected ? [] : content.map(item => item.bidNoticeId))); setInvalidSelection(false); }}>
            전체 선택
          </Button>
          <span className="type-body-7 text-grayscale-700" role="status">{selected.length.toLocaleString("ko-KR")}건 선택</span>
        </>}
      </div>
      <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
        {editing ? <>
          <Button variant="danger" size="xs" className="min-h-9" disabled={!selected.length}
            onClick={() => openConfirmation({ scope: "SELECTED", bidNoticeIds: selected })}>선택 해제</Button>
          <Button variant="danger" size="xs" className="min-h-9"
            onClick={() => openConfirmation({ scope: "ALL" })}>전체 해제</Button>
          <Button size="xs" className="min-h-9" onClick={() => {
            setEditing(false);
            setSelectedIds(new Set());
            setInvalidSelection(false);
            requestAnimationFrame(() => editButton.current?.focus());
          }}>완료</Button>
        </> : <>
          <SettingsLink />
          {content.length > 0 && (
            <Button variant="gray" size="xs" className="min-h-9" ref={editButton}
              onClick={() => { onEdit(); setEditing(true); }}>편집</Button>
          )}
        </>}
      </div>
    </div>
  );

  if (!totalElements) {
    return (
      <>{toolbar}<div className="flex flex-col items-center gap-4 rounded-2xl bg-grayscale-50 px-6 py-16 text-center">
        <Image alt="" src="/icon/24dp/question_note.svg" width={80} height={80} />
        <h2 className="type-heading-7 text-grayscale-800">{category === null ? "아직 알림을 설정한 공고가 없어요." : "이 분류에 알림을 설정한 공고가 없어요."}</h2>
        {category === null && <ButtonLink href="/bids">입찰공고 보러가기</ButtonLink>}
      </div></>
    );
  }
  if (!content.length) {
    return <>{toolbar}<Message text={`등록 공고 ${totalElements.toLocaleString("ko-KR")}건이 있지만 이 페이지에는 공고가 없어요.`}>
      <Button onClick={() => onPageChange(1)} variant="outline">첫 페이지로 돌아가기</Button>
    </Message></>;
  }

  return (
    <>
      {toolbar}
      {invalidSelection && <p className="mb-4 type-body-2 text-danger" role="alert">해제할 공고의 범위와 선택을 확인해 주세요.</p>}
      <ul aria-label="알림 설정 공고 목록" role="list" className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {content.map(item => (
          <AlertCard item={item} key={item.bidNoticeId} details={item.cardDetails ?? view.details.get(String(item.bidNoticeId))} loading={view.detailsLoading}
            selection={editing ? { active: selectedIds.has(item.bidNoticeId), onChange: active => changeSelection(item.bidNoticeId, active) } : undefined} />
        ))}
      </ul>
      {totalPages > 1 && (
        <div className="mt-8 flex justify-center">
          <Pagination ariaLabel="알림 설정 공고 페이지" page={page + 1} totalPages={totalPages} onPageChange={onPageChange} />
        </div>
      )}
      {confirmation && (
        <BidAlertReleaseDialog release={confirmation} pending={pending}
          onCancel={() => setConfirmation(null)} onConfirm={() => void submitRelease()} />
      )}
    </>
  );
}

function AlertCard({ item, details, loading, selection }: {
  item: BidAlertListItem;
  details?: BidNoticeCardDetails;
  loading: boolean;
  selection?: { active: boolean; onChange: (active: boolean) => void };
}) {
  const missing = loading ? "확인 중" : "—";
  const [kind, tone] = details ? bidTypes[details.bidType] : ["유형 " + (loading ? "확인 중" : "미확인"), "primary"] as const;
  const price = details?.estimatedPrice;
  const card = (
    <BidCard variant="stroke" className="h-full max-w-none" category={kind} categoryTone={tone} title={item.title}
      publishedAt={<time dateTime={item.registeredAt} title="알림 등록일">{formatDate(item.registeredAt)}</time>}
      noticeNumber={item.noticeNumber} organization={details?.agency ?? missing} contractMethod={details?.contractMethod ?? missing}
      closesAt={formatDate(item.bidCloseAt, true)} estimatedPrice={price == null ? missing : price.toLocaleString("ko-KR")}
      estimatedPriceUnit={price == null ? "" : "원"}>
      <p className="type-body-7 text-grayscale-700">
        {statusLabels[item.status] ?? progressLabels[item.progressState]}
        {item.openAt && <span className="ml-2 text-grayscale-600">개찰 {formatDate(item.openAt, true)}</span>}
      </p>
    </BidCard>
  );
  return (
    <li className="relative min-w-0">
      {selection ? <>
        <div aria-hidden="true" className="h-full opacity-20">{card}</div>
        <CheckboxCircle active={selection.active} ariaLabel={`${item.title} 선택`} onActiveChange={selection.onChange} size="lg"
          className="absolute inset-0 m-auto min-h-11 min-w-11 rounded-full focus-visible:outline-2 focus-visible:outline-primary-400" />
      </> : (
        <Link prefetch={false} href={bidDetailHref(String(item.bidNoticeId))}
          className="block h-full rounded-[20px] focus-visible:outline-2 focus-visible:outline-primary-400 hover:[&_h3]:underline">
          {card}
        </Link>
      )}
    </li>
  );
}

function formatDate(value: string | null, includeTime = false) {
  return value ? (includeTime ? dateTimeFormat : dateFormat).format(new Date(value)).replaceAll("-", ".") : "—";
}

function Message({ text, error = false, children }: { text: string; error?: boolean; children?: ReactNode }) {
  return (
    <div role={error ? "alert" : "status"} className="flex flex-col items-center gap-4 rounded-2xl bg-grayscale-50 px-6 py-12 text-center">
      <p className={`type-body-2 ${error ? "text-danger" : "text-grayscale-700"}`}>{text}</p>
      {children}
    </div>
  );
}

function LoginLink({ query }: { query: BidAlertListQuery }) {
  return <ButtonLink href={`/auth?mode=login&next=${encodeURIComponent(bidAlertListPath(query.category, query.page))}`}>로그인하고 돌아오기</ButtonLink>;
}
