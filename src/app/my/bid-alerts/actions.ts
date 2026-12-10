"use server";

import { bidAlertPageSize } from "@/data/bid-alerts/contracts";
import type { BidNoticeCardDetails } from "@/data/bids/contracts";
import { getBidNoticeCardDetails } from "@/data/bids/server";

export async function readBidAlertCardDetails(ids: number[]) {
  if (!Array.isArray(ids) || ids.length > bidAlertPageSize || ids.some(id => !Number.isSafeInteger(id) || id <= 0)) {
    return { items: [], incomplete: true };
  }

  const unique = [...new Set(ids)];
  const items: BidNoticeCardDetails[] = [];
  let incomplete = false;
  const concurrency = 4;
  for (let start = 0; start < unique.length; start += concurrency) {
    const results = await Promise.allSettled(unique.slice(start, start + concurrency).map(id => getBidNoticeCardDetails(String(id))));
    for (const result of results) {
      if (result.status === "rejected") incomplete = true;
      else if (result.value) items.push(result.value);
    }
  }
  return { items, incomplete };
}
