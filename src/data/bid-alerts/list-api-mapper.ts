import { isCount, isDate, isRecord } from "../mock/validation";
import { ApiError } from "../shared/errors";
import { bidAlertCountKeys, isBidAlertCategory, type BidAlertCounts, type BidAlertListItem, type BidAlertListPage, type BidAlertListQuery } from "./contracts";

const statuses = ["NORMAL", "MODIFIED", "CANCELLED", "REBID"] as const;
const progressStates = ["UPCOMING", "OPEN", "CLOSED", "RESULT_AVAILABLE", "CANCELLED"] as const;
const isNullableDate = (value: unknown): value is string | null => value === null || isDate(value);

function invalidList(): never {
  throw new ApiError(200, "INVALID_BID_ALERT_LIST", "공고 알림 목록의 응답을 확인하지 못했습니다.");
}

export function parseBidAlertCounts(value: unknown): BidAlertCounts | null {
  if (!isRecord(value)) return null;
  const { total, general, corrected, closed, resultCompleted } = value;
  if (!isCount(total) || !isCount(general) || !isCount(corrected) || !isCount(closed) || !isCount(resultCompleted) ||
    total !== general + corrected + closed + resultCompleted) return null;
  return { total, general, corrected, closed, resultCompleted };
}

function mapItem(value: unknown): BidAlertListItem {
  if (!isRecord(value)) invalidList();
  const { bidNoticeId, bidNtceNo, bidNtceOrd, noticeName, category, bidBeginAt, bidCloseAt, openAt, registeredAt } = value;
  const status = statuses.find(status => status === value.status);
  const progressState = progressStates.find(state => state === value.progressState);
  if (!isCount(bidNoticeId) || bidNoticeId === 0 || typeof bidNtceNo !== "string" || !bidNtceNo.trim() ||
    typeof bidNtceOrd !== "string" || typeof noticeName !== "string" || !noticeName.trim() ||
    !isBidAlertCategory(category) || !status || !progressState || !isDate(registeredAt) ||
    !isNullableDate(bidBeginAt) || !isNullableDate(bidCloseAt) || !isNullableDate(openAt)) invalidList();

  return {
    bidNoticeId,
    noticeNumber: bidNtceOrd ? `${bidNtceNo}-${bidNtceOrd}` : bidNtceNo,
    title: noticeName,
    category, status, progressState, registeredAt, bidBeginAt, bidCloseAt, openAt,
  };
}

export function mapBidAlertList(value: unknown, query: BidAlertListQuery): BidAlertListPage {
  if (!isRecord(value) || !Array.isArray(value.content) || value.category !== query.category ||
    value.page !== query.page || value.size !== query.size || !isCount(value.totalElements) || !isCount(value.totalPages)) invalidList();

  const counts = parseBidAlertCounts(value.counts);
  if (!counts) invalidList();
  const totalElements = counts[query.category === null ? "total" : bidAlertCountKeys[query.category]];
  const totalPages = Math.ceil(totalElements / query.size);
  const expectedRows = Math.max(0, Math.min(query.size, totalElements - query.page * query.size));
  if (value.totalElements !== totalElements || value.totalPages !== totalPages || value.content.length !== expectedRows) invalidList();

  const content = value.content.map(mapItem);
  if (new Set(content.map(item => item.bidNoticeId)).size !== content.length ||
    (query.category !== null && content.some(item => item.category !== query.category))) invalidList();

  return { ...query, content, counts, totalElements, totalPages };
}
