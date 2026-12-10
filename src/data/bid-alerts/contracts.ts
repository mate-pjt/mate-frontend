import type { BidNoticeCardDetails } from "../bids/contracts";
import type { AuthAccess } from "../shared/http";

export type BidNoticeAlertStatus = {
  bidNoticeId: number;
  active: boolean;
  registeredAt: string | null;
};

export const bidAlertCategories = ["GENERAL", "CORRECTED", "CLOSED", "RESULT_COMPLETED"] as const;
export type BidAlertCategory = (typeof bidAlertCategories)[number];
export const bidAlertMaxPage = 2_147_483_647;
export const bidAlertPageSize = 20;

export function isBidAlertCategory(value: unknown): value is BidAlertCategory {
  return bidAlertCategories.some(category => category === value);
}

export type BidAlertCounts = {
  total: number;
  general: number;
  corrected: number;
  closed: number;
  resultCompleted: number;
};
export const bidAlertCountKeys = {
  GENERAL: "general", CORRECTED: "corrected", CLOSED: "closed", RESULT_COMPLETED: "resultCompleted",
} as const satisfies Record<BidAlertCategory, keyof BidAlertCounts>;

export type BidAlertListQuery = {
  category: BidAlertCategory | null;
  page: number;
  size: number;
};
export type BidAlertListItem = Pick<BidNoticeCardDetails, "noticeNumber" | "title" | "status" | "bidBeginAt" | "bidCloseAt" | "openAt"> & {
  bidNoticeId: number;
  category: BidAlertCategory;
  progressState: "UPCOMING" | "OPEN" | "CLOSED" | "RESULT_AVAILABLE" | "CANCELLED";
  registeredAt: string;
  cardDetails?: BidNoticeCardDetails;
};
export type BidAlertListPage = BidAlertListQuery & {
  content: BidAlertListItem[];
  totalElements: number;
  totalPages: number;
  counts: BidAlertCounts;
};
export type BidAlertRelease =
  | { scope: "SELECTED"; bidNoticeIds: readonly number[] }
  | { scope: "ALL"; bidNoticeIds?: never };
export type BidAlertReleaseResult = { releasedCount: number; counts: BidAlertCounts };

export type ReadBidAlertCardDetails = (ids: number[]) => Promise<{ items: BidNoticeCardDetails[]; incomplete: boolean }>;

export interface BidAlertsRepository {
  getBidAlertList(access: AuthAccess, query: BidAlertListQuery, signal?: AbortSignal): Promise<BidAlertListPage>;
  releaseBidAlerts(access: AuthAccess, release: BidAlertRelease, signal?: AbortSignal): Promise<BidAlertReleaseResult>;
  getBidNoticeAlert(access: AuthAccess, bidNoticeId: string, signal?: AbortSignal): Promise<BidNoticeAlertStatus>;
  activateBidNoticeAlert(access: AuthAccess, bidNoticeId: string): Promise<BidNoticeAlertStatus>;
  deactivateBidNoticeAlert(access: AuthAccess, bidNoticeId: string): Promise<BidNoticeAlertStatus>;
}
