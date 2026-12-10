import { isCount, isRecord } from "../mock/validation";
import { ApiError } from "../shared/errors";
import type { BidAlertRelease, BidAlertReleaseResult } from "./contracts";
import { parseBidAlertCounts } from "./list-api-mapper";

export function parseBidAlertRelease(value: unknown): BidAlertRelease {
  if (isRecord(value) && Object.hasOwn(value, "scope")) {
    const keys = Object.keys(value);
    if (value.scope === "ALL" && keys.length === 1) return { scope: "ALL" };
    if (value.scope === "SELECTED" && keys.length === 2 && keys.includes("bidNoticeIds") &&
      Array.isArray(value.bidNoticeIds) && value.bidNoticeIds.length >= 1 && value.bidNoticeIds.length <= 1_000) {
      const ids: unknown[] = Array.from(value.bidNoticeIds);
      if (ids.every((id): id is number => isCount(id) && id > 0)) {
        return { scope: "SELECTED", bidNoticeIds: [...new Set(ids)] };
      }
    }
  }
  throw new ApiError(400, "INVALID_BID_ALERT_RELEASE", "해제할 공고의 범위와 선택을 확인해 주세요.");
}

export function mapBidAlertReleaseResult(value: unknown, release: BidAlertRelease): BidAlertReleaseResult {
  if (isRecord(value) && isCount(value.releasedCount)) {
    const counts = parseBidAlertCounts(value.counts);
    if (counts && (release.scope === "ALL" || value.releasedCount <= release.bidNoticeIds.length)) {
      return { counts, releasedCount: value.releasedCount };
    }
  }
  throw new ApiError(200, "INVALID_BID_ALERT_RELEASE_RESULT", "공고 알림의 해제 결과를 확인하지 못했습니다.");
}
