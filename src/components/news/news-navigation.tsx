"use client";

import Link, { useLinkStatus } from "next/link";
import { useSearchParams } from "next/navigation";

import { StrokeLeftArrowIcon } from "@/components/icons";
import { getNewsReturnHref } from "@/lib/news-list-url";

export function NewsBackLink({ href }: { href: string }) {
  return (
    <Link
      className="inline-flex min-h-11 items-center gap-2 rounded-sm type-body-3 text-grayscale-700 hover:text-grayscale-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
      href={href}
      prefetch={false}
    >
      <StrokeLeftArrowIcon aria-hidden className="size-4 shrink-0" />
      소식 목록으로 돌아가기
    </Link>
  );
}

export function NewsContextBackLink() {
  const searchParams = useSearchParams();
  return <NewsBackLink href={getNewsReturnHref(searchParams)} />;
}

export function NewsDetailPending() {
  const { pending } = useLinkStatus();

  return pending ? <span className="block type-body-7 text-grayscale-700" role="status">소식을 불러오는 중입니다.</span> : null;
}
