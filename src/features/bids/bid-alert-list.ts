import { bidAlertMaxPage, bidAlertPageSize, isBidAlertCategory, type BidAlertListQuery } from "@/data/bid-alerts/contracts";

export function bidAlertListQuery(params: { category?: string | string[]; page?: string | string[] }): BidAlertListQuery {
  const page = typeof params.page === "string" && /^[1-9]\d*$/.test(params.page) ? Number(params.page) - 1 : 0;
  return {
    category: isBidAlertCategory(params.category) ? params.category : null,
    page: page <= bidAlertMaxPage ? page : 0,
    size: bidAlertPageSize,
  };
}

export function bidAlertListPath(category: BidAlertListQuery["category"] = null, page = 0) {
  const params = new URLSearchParams();
  if (category !== null) params.set("category", category);
  if (page > 0) params.set("page", String(page + 1));
  return `/my/bid-alerts${params.size ? `?${params}` : ""}`;
}
