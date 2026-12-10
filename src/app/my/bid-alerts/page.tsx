import type { Metadata } from "next";

import { MyBidAlertsClient } from "@/components/my/my-bid-alerts-client";
import { bidAlertListQuery } from "@/features/bids/bid-alert-list";
import { noIndexRobots } from "@/lib/metadata";

import { readBidAlertCardDetails } from "./actions";

export const metadata: Metadata = {
  title: "알림 설정 공고",
  description: "알림을 설정한 입찰공고를 확인합니다.",
  robots: noIndexRobots,
};

export default async function MyBidAlertsPage({ searchParams }: { searchParams: Promise<{ category?: string | string[]; page?: string | string[] }> }) {
  return <MyBidAlertsClient query={bidAlertListQuery(await searchParams)} readCardDetailsAction={readBidAlertCardDetails} />;
}
