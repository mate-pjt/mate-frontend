import "server-only";

import type { CommonResponse } from "./api-types";
import type { BidDetailRepository } from "./contracts";
import {
  mapAttachments,
  mapBidCorrectionRounds,
  mapBidDetail,
  mapBidNoticeCardDetails,
  mapParticipantPage,
  mapPurchases,
  mapRelated,
  mapResults,
} from "./detail-api-mapper";
import type {
  BidNoticeAttachmentListDto,
  BidNoticeCorrectionRoundListDto,
  BidNoticeDetailDto,
  BidNoticePurchaseItemDto,
  BidNoticeResultsDto,
  BidParticipantPageDto,
  RelatedBidNoticeDto,
} from "./detail-api-types";
import type { BidParticipant, DetailSection } from "@/types/bid-detail";

const publishedResultStatuses = new Set(["OPENED", "AWARD_PENDING", "AWARDED", "UNSUCCESSFUL", "REBID"]);

export function createHttpBidDetailRepository(apiBaseUrl: string, fetcher: typeof fetch = (...args) => fetch(...args)): BidDetailRepository {

  const repository: BidDetailRepository = {
    getBidCorrectionRounds(query, signal) {
      return section(async () => {
        if (!validId(query.id)) throw new Error("공고 ID가 올바르지 않습니다.");
        const data = await getData<BidNoticeCorrectionRoundListDto>(`/api/v1/bid-notices/${query.id}/correction-rounds`, false, signal);
        return mapBidCorrectionRounds(data, query);
      });
    },
    async getBidDetail(query) {
      const base = `/api/v1/bid-notices/${query.id}`;
      const detailDto = await getDetailDto(query.id, query.classificationNo);
      if (!detailDto) return null;

      const bid = mapBidDetail(detailDto);
      const selectedClass = bid.classificationNo ? `bidClsfcNo=${encodeURIComponent(bid.classificationNo)}` : "";
      const classified = (path: string, params?: string) => {
        const values = [selectedClass, params].filter(Boolean).join("&");
        return `${base}/${path}${values ? `?${values}` : ""}`;
      };

      const [attachments, related, results, purchases] = await Promise.all([
        section(() => getData<BidNoticeAttachmentListDto>(`${base}/attachments`).then((data) => {
          assertSectionId(data, query.id);
          return mapAttachments(data, apiBaseUrl);
        })),
        section(() => getData<RelatedBidNoticeDto>(classified("related-notices", "page=0&size=3")).then(mapRelated)),
        section(() => getData<BidNoticeResultsDto>(classified("bid-results")).then((data) => {
          assertSectionId(data, query.id);
          return mapResults(data);
        })),
        bid.bidType !== "goods" ? Promise.resolve(null) : section(() =>
          getData<BidNoticePurchaseItemDto>(classified("purchase-items", `page=${query.itemPage - 1}&size=10`)).then((data) => {
            assertSectionId(data, query.id);
            return mapPurchases(data);
          }),
        ),
      ]);

      const selectedResult = results.status === "ready"
        ? results.data.find((item) => item.id === query.resultId) ?? results.data[0]
        : null;
      const loadParticipantPage = (resultId: string, page: number, size: number) => getData<BidParticipantPageDto>(
        `${base}/bid-results/${resultId}/participants?page=${page}&size=${size}`,
      ).then((data) => {
          assertSectionId(data, query.id);
          if (String(data.bidResultId) !== resultId) throw new Error("개찰결과 회차가 일치하지 않습니다.");
          return mapParticipantPage(data);
        });
      const [participants, firstPage] = selectedResult
        ? await Promise.all([
          section(() => loadParticipantPage(selectedResult.id, query.participantsPage - 1, 20)),
          query.participantsPage === 1 ? Promise.resolve(null) : section(() => loadParticipantPage(selectedResult.id, 0, 3)),
        ])
        : [null, null];
      const podiumSource = firstPage ?? participants;
      const podium: DetailSection<readonly BidParticipant[]> | null = podiumSource?.status === "ready"
        ? { status: "ready", data: podiumSource.data.items.slice(0, 3) }
        : podiumSource?.status === "error" ? { status: "error", data: null } : null;

      return { bid, attachments, related, results, purchases, selectedResultId: selectedResult?.id ?? null, participants, podium };
    },
    async getBidNoticeCardDetails(id, includeResult) {
      const detail = await getDetailDto(id);
      if (!detail) return null;

      const card = mapBidNoticeCardDetails(detail);
      if (!includeResult) return card;

      const results = await getData<BidNoticeResultsDto>(`/api/v1/bid-notices/${id}/bid-results`);
      assertSectionId(results, id);
      return { ...card, resultAvailable: mapResults(results).some(result => publishedResultStatuses.has(result.status)) };
    },
  };

  async function getDetailDto(id: string, classificationNo: string | null = null) {
    if (!validId(id)) return null;
    const selection = classificationNo ? `?${new URLSearchParams({ bidClsfcNo: classificationNo })}` : "";
    const detail = await getData<BidNoticeDetailDto>(`/api/v1/bid-notices/${id}${selection}`, true);
    if (detail && String(detail.id) !== id) throw new Error("입찰공고 상세 ID가 일치하지 않습니다.");
    return detail;
  }

  function getData<T>(path: string, allowNotFound?: false, signal?: AbortSignal): Promise<T>;
  function getData<T>(path: string, allowNotFound: true): Promise<T | null>;
  async function getData<T>(path: string, allowNotFound = false, signal?: AbortSignal): Promise<T | null> {
    let response: Response;
    try {
      response = await fetcher(`${apiBaseUrl}${path}`, {
        headers: { Accept: "application/json" },
        cache: "no-store",
        credentials: "omit",
        ...(signal ? { signal } : {}),
      });
    } catch {
      throw new Error("입찰공고 서버에 연결하지 못했습니다.");
    }

    if (allowNotFound && response.status === 404) return null;
    const payload = await response.json().catch(() => null) as CommonResponse<T> | null;
    if (!response.ok || payload?.isSuccess !== true || payload.data == null) {
      throw new Error("입찰공고 정보를 불러오지 못했습니다.");
    }
    return payload.data;
  }

  return repository;
}

async function section<T>(load: () => Promise<T>): Promise<DetailSection<T>> {
  try {
    return { status: "ready", data: await load() };
  } catch {
    return { status: "error", data: null };
  }
}

function assertSectionId(data: { bidNoticeId: number }, id: string) {
  if (String(data.bidNoticeId) !== id) throw new Error("입찰공고 섹션 ID가 일치하지 않습니다.");
}

function validId(value: string) {
  return /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value));
}
