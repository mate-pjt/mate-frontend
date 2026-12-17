import Image from "next/image";

import { UpArrowIcon } from "@/components/icons";
import type { NewsCategory } from "@/data/news/contracts";

export const newsCategoryLabels = {
  all: "전체",
  UPDATE: "업데이트",
  NOTICE: "공지사항",
} as const;

export const newsFocusClass = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700";

export function NewsCategoryIcon({ category, small = false }: { category: NewsCategory | null; small?: boolean }) {
  const frame = "relative grid shrink-0 place-items-center " + (small ? "size-4" : "size-6");
  if (category === "UPDATE") {
    return (
      <span aria-hidden className={frame}>
        <Image alt="" className="h-auto w-5/6" height={20} src="/icon/24dp/news-update.svg" unoptimized width={20} />
        <Image
          alt=""
          className="absolute top-[25.29%] left-[33.11%] h-auto w-[41.89%]"
          height={12}
          src="/icon/24dp/news-update-hand.svg"
          unoptimized
          width={10}
        />
      </span>
    );
  }
  if (category === "NOTICE") {
    return (
      <span aria-hidden className={frame}>
        <span className="grid size-5/6 place-items-center overflow-hidden">
          <Image alt="" className="h-auto w-[77%] rotate-45" height={20} src="/icon/24dp/news-notice.svg" unoptimized width={15} />
        </span>
      </span>
    );
  }
  return (
    <span aria-hidden className={frame}>
      <Image alt="" height={24} src="/icon/24dp/mate.svg" unoptimized width={24} />
    </span>
  );
}

const kstDate = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function formatPublishedDate(value: string): string {
  return kstDate.formatToParts(new Date(value))
    .filter((part) => part.type !== "literal")
    .map((part) => part.value)
    .join(".");
}

export function NewsCategoryBadge({ category }: { category: NewsCategory }) {
  const color = category === "UPDATE" ? "bg-primary-100 text-primary-800" : "bg-danger-surface text-grayscale-800";
  return (
    <span className={"inline-flex items-center gap-1 rounded-md px-2 py-1 type-body-6 " + color}>
      <NewsCategoryIcon category={category} small />
      {newsCategoryLabels[category]}
    </span>
  );
}

export function NewsPublishedDate({ publishedAt }: { publishedAt: string }) {
  return <time className="type-body-3 text-grayscale-700" dateTime={publishedAt}>{formatPublishedDate(publishedAt)}</time>;
}

export function NewsScrollToTop() {
  return (
    <a
      aria-label="페이지 상단으로 이동"
      className={"ml-auto mr-4 mt-6 flex size-12 items-center justify-center rounded-full bg-grayscale-800 text-basic-white hover:bg-grayscale-700 sm:fixed sm:bottom-12 sm:right-12 sm:z-20 sm:m-0 sm:size-16 " + newsFocusClass}
      href="#top"
    >
      <UpArrowIcon aria-hidden className="size-6 sm:size-8" />
    </a>
  );
}
