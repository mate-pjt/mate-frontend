import { ApiError } from "../shared/errors";
import type { AuthAccess, HttpClient } from "../shared/http";
import type { BidAlertListQuery, BidNoticeAlertStatus, BidAlertsRepository } from "./contracts";
import { mapBidAlertList } from "./list-api-mapper";
import { assertBidAlertListQuery } from "./list-contract";
import { mapBidAlertReleaseResult, parseBidAlertRelease } from "./release-contract";

const alertsPath = "/api/v1/me/bid-notice-alerts";
export function createHttpBidAlertsRepository(http: HttpClient): BidAlertsRepository {
  const authorizedRequest = http.authorized;
  function alertPath(bidNoticeId: string): string {
    return `${alertsPath}/${encodeURIComponent(bidNoticeId)}`;
  }

  async function getBidAlertList(access: AuthAccess, query: BidAlertListQuery, signal?: AbortSignal) {
    assertBidAlertListQuery(query);
    const params = new URLSearchParams({ page: String(query.page), size: String(query.size) });
    if (query.category !== null) params.set("category", query.category);
    const response = await authorizedRequest<unknown>(access, `${alertsPath}?${params}`, { signal });
    return mapBidAlertList(response, query);
  }

  const releaseBidAlerts: BidAlertsRepository["releaseBidAlerts"] = async (access, release, signal) => {
    signal?.throwIfAborted();
    const body = parseBidAlertRelease(release);
    const response = await authorizedRequest<unknown>(access, "/api/v1/me/bid-notice-alert-releases", {
      method: "POST", body, signal, retryUnauthorized: false,
    });
    return mapBidAlertReleaseResult(response, body);
  };

  async function requestAlertStatus(access: AuthAccess, bidNoticeId: string, method: "GET" | "PUT" | "DELETE", signal?: AbortSignal) {
    const result = await authorizedRequest<BidNoticeAlertStatus>(access, alertPath(bidNoticeId), { method, signal });
    if (
      String(result.bidNoticeId) !== bidNoticeId ||
      typeof result.active !== "boolean" ||
      (result.registeredAt !== null && typeof result.registeredAt !== "string")
    ) {
      throw new ApiError(200, "INVALID_ALERT_RESPONSE", "서버의 알림 상태를 확인하지 못했습니다. 다시 시도해 주세요.");
    }
    return result;
  }

  function getBidNoticeAlert(access: AuthAccess, bidNoticeId: string, signal?: AbortSignal) {
    return requestAlertStatus(access, bidNoticeId, "GET", signal);
  }

  function activateBidNoticeAlert(access: AuthAccess, bidNoticeId: string) {
    return requestAlertStatus(access, bidNoticeId, "PUT");
  }

  function deactivateBidNoticeAlert(access: AuthAccess, bidNoticeId: string) {
    return requestAlertStatus(access, bidNoticeId, "DELETE");
  }

  return { getBidAlertList, releaseBidAlerts, getBidNoticeAlert, activateBidNoticeAlert, deactivateBidNoticeAlert };
}
