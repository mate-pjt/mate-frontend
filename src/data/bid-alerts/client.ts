import { getDataConfig } from "../config";
import { getMockRuntime } from "../mock/runtime";
import { getHttpClient } from "../shared/client";
import type { AuthAccess } from "../shared/http";
import type { BidAlertListQuery, BidAlertRelease, BidAlertsRepository, ReadBidAlertCardDetails } from "./contracts";
import { createHttpBidAlertsRepository } from "./http-repository";
import { createMockBidAlertsRepository } from "./mock-repository";
export type * from "./contracts";

let apiRepository: BidAlertsRepository | null = null;
function getRepository(readCardDetails?: ReadBidAlertCardDetails): BidAlertsRepository {
  if (getDataConfig().sources.bidAlerts === "mock") return createMockBidAlertsRepository(getMockRuntime(), readCardDetails);
  return apiRepository ??= createHttpBidAlertsRepository(getHttpClient());
}

export function getBidAlertList(access: AuthAccess, query: BidAlertListQuery, readCardDetails: ReadBidAlertCardDetails, signal?: AbortSignal) {
  return getRepository(readCardDetails).getBidAlertList(access, query, signal);
}
export function releaseBidAlerts(access: AuthAccess, release: BidAlertRelease, readCardDetails: ReadBidAlertCardDetails, signal?: AbortSignal) {
  return getRepository(readCardDetails).releaseBidAlerts(access, release, signal);
}
export const getBidNoticeAlert: BidAlertsRepository["getBidNoticeAlert"] = (...args) => getRepository().getBidNoticeAlert(...args);
export const activateBidNoticeAlert: BidAlertsRepository["activateBidNoticeAlert"] = (...args) => getRepository().activateBidNoticeAlert(...args);
export const deactivateBidNoticeAlert: BidAlertsRepository["deactivateBidNoticeAlert"] = (...args) => getRepository().deactivateBidNoticeAlert(...args);
