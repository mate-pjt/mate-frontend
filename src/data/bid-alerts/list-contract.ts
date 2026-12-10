import { isCount } from "../mock/validation";
import { ApiError } from "../shared/errors";
import { bidAlertMaxPage, isBidAlertCategory, type BidAlertListQuery } from "./contracts";

export function assertBidAlertListQuery({ category, page, size }: BidAlertListQuery) {
  if ((category !== null && !isBidAlertCategory(category)) || !isCount(page) || page > bidAlertMaxPage ||
    !isCount(size) || size < 1 || size > 100) {
    throw new ApiError(400, "INVALID_BID_ALERT_QUERY", "공고 알림 목록의 조회 범위를 확인해 주세요.");
  }
}
