import type { BidNoticeCardDetails } from "../bids/contracts";
import { ApiError } from "../shared/errors";
import type { AuthAccess } from "../shared/http";
import { mockAccount, type MockRuntime } from "../mock/runtime";
import { isCount, isDate, isRecord } from "../mock/validation";
import { bidAlertCountKeys, bidAlertPageSize, type BidAlertCounts, type BidAlertListItem, type BidAlertsRepository, type BidNoticeAlertStatus, type ReadBidAlertCardDetails } from "./contracts";
import { assertBidAlertListQuery } from "./list-contract";
import { parseBidAlertRelease } from "./release-contract";

type Registrations = Record<string, BidNoticeAlertStatus>;

function valid(value: unknown): value is Registrations {
  return isRecord(value) && Object.values(value).every(item => isRecord(item) && isCount(item.bidNoticeId) && typeof item.active === "boolean" && (item.registeredAt === null || isDate(item.registeredAt)));
}
export function createMockBidAlertsRepository(runtime: MockRuntime, readCardDetails?: ReadBidAlertCardDetails): BidAlertsRepository {
  const readState = (account: string) => runtime.store.read<Registrations>(account, "bid-alerts", () => ({}), valid);

  function assertAccount(access: AuthAccess, account: string, signal?: AbortSignal) {
    signal?.throwIfAborted();
    access.assertRequestScope?.();
    if (runtime.account(access) !== account) throw new ApiError(401, "ACCOUNT_CHANGED", "로그인 계정이 변경됐습니다.");
  }

  async function readVisibleAlerts(access: AuthAccess, account: string, registrations: Registrations, signal?: AbortSignal) {
    assertAccount(access, account, signal);
    const requestedAt = runtime.now();
    const active = Object.values(registrations)
      .flatMap(item => item.active && item.registeredAt !== null ? [{ id: item.bidNoticeId, registeredAt: item.registeredAt }] : [])
      .sort((a, b) => Date.parse(b.registeredAt) - Date.parse(a.registeredAt) || b.id - a.id);
    const items: BidAlertListItem[] = [];
    const counts: BidAlertCounts = { total: 0, general: 0, corrected: 0, closed: 0, resultCompleted: 0 };

    if (active.length && !readCardDetails) throw unavailableList();
    if (readCardDetails) {
      for (let start = 0; start < active.length; start += bidAlertPageSize) {
        const batch = active.slice(start, start + bidAlertPageSize);
        const result = await readCardDetails(batch.map(item => item.id));
        assertAccount(access, account, signal);
        if (result.incomplete) throw unavailableList();

        const notices = new Map(result.items.map(notice => [notice.id, notice]));
        for (const item of batch) {
          const notice = notices.get(String(item.id));
          if (!notice) continue;
          const row = listItem(notice, item.id, item.registeredAt, requestedAt);
          counts[bidAlertCountKeys[row.category]] += 1;
          counts.total += 1;
          items.push(row);
        }
      }
    }
    return { items, counts };
  }

  const getBidAlertList: BidAlertsRepository["getBidAlertList"] = async (access, query, signal) => {
    assertBidAlertListQuery(query);
    const account = await mockAccount(runtime, access, "bidAlerts", signal);
    const visible = await readVisibleAlerts(access, account, readState(account), signal);
    assertAccount(access, account, signal);
    const items = query.category === null ? visible.items : visible.items.filter(item => item.category === query.category);
    const start = query.page * query.size;
    return { ...query, content: items.slice(start, start + query.size), totalElements: items.length, totalPages: Math.ceil(items.length / query.size), counts: visible.counts };
  };

  const releaseBidAlerts: BidAlertsRepository["releaseBidAlerts"] = async (access, release, signal) => {
    const request = parseBidAlertRelease(release);
    const account = await mockAccount(runtime, access, "bidAlerts", signal);
    assertAccount(access, account, signal);
    const state = readState(account);
    const before = JSON.stringify(state);
    const ids = request.scope === "ALL" ? Object.keys(state) : request.bidNoticeIds.map(String);
    let releasedCount = 0;
    for (const id of ids) {
      const item = state[id];
      if (!item?.active) continue;
      state[id] = { ...item, active: false, registeredAt: null };
      releasedCount += 1;
    }
    const { counts } = await readVisibleAlerts(access, account, state, signal);
    assertAccount(access, account, signal);
    if (JSON.stringify(readState(account)) !== before) {
      throw new ApiError(409, "BID_ALERT_STATE_CHANGED", "알림 설정이 변경됐습니다. 최신 목록을 확인해 주세요.");
    }
    if (releasedCount) runtime.store.write(account, "bid-alerts", state);
    return { releasedCount, counts };
  };

  async function status(access: AuthAccess, id: string, active?: boolean, signal?: AbortSignal) {
    const account = await mockAccount(runtime, access, "bidAlerts", signal);
    if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) throw new ApiError(400, "BID_ID_INVALID", "공고 ID가 올바르지 않습니다.");
    const state = readState(account);
    const item = state[id] ?? { bidNoticeId: Number(id), active: false, registeredAt: null };
    if (active !== undefined) { item.active = active; item.registeredAt = active ? item.registeredAt ?? new Date(runtime.now()).toISOString() : null; state[id] = item; runtime.store.write(account, "bid-alerts", state); }
    return item;
  }
  return {
    getBidAlertList,
    releaseBidAlerts,
    getBidNoticeAlert: (access, id, signal) => status(access, id, undefined, signal),
    activateBidNoticeAlert: (access, id) => status(access, id, true),
    deactivateBidNoticeAlert: (access, id) => status(access, id, false),
  };
}

function unavailableList() {
  return new ApiError(503, "BID_ALERT_NOTICES_UNAVAILABLE", "등록한 공고의 공개 상태를 확인하지 못했습니다.");
}

function listItem(notice: BidNoticeCardDetails, bidNoticeId: number, registeredAt: string, now: number): BidAlertListItem {
  const { title, noticeNumber, status, bidBeginAt, bidCloseAt, openAt, resultAvailable } = notice;
  const upcoming = bidBeginAt !== null && Date.parse(bidBeginAt) > now;
  const closed = !upcoming && bidCloseAt !== null && Date.parse(bidCloseAt) <= now;
  const progressState = status === "CANCELLED" ? "CANCELLED" : resultAvailable ? "RESULT_AVAILABLE" :
    closed ? "CLOSED" : upcoming ? "UPCOMING" : "OPEN";
  const category = resultAvailable ? "RESULT_COMPLETED" : closed || status === "CANCELLED" ? "CLOSED" :
    status === "MODIFIED" || status === "REBID" ? "CORRECTED" : "GENERAL";
  return { bidNoticeId, title, noticeNumber, status, bidBeginAt, bidCloseAt, openAt, category, progressState, registeredAt, cardDetails: notice };
}
