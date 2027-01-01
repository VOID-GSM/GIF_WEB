"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { uniqueBy } from "@/shared/utils";

export function Message({
  text,
  tone = "default",
}: {
  text: string;
  tone?: "default" | "error";
}) {
  return (
    <p
      className={`py-10 text-center text-[14px] ${
        tone === "error" ? "text-red-500" : "text-gray-500"
      }`}
    >
      {text}
    </p>
  );
}

interface SectionFilterProps<T extends string> {
  label: string;
  sections: { value: T; label: string }[];
  selected: T;
  onSelect: (section: T) => void;
}

/** 탭 안에서 프로젝트·댓글·회고록 중 볼 목록을 고른다 */
export function SectionFilter<T extends string>({
  label,
  sections,
  selected,
  onSelect,
}: SectionFilterProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {sections.map(({ value, label: sectionLabel }) => (
        <button
          key={value}
          type="button"
          aria-pressed={selected === value}
          onClick={() => onSelect(value)}
          className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-600 ${
            selected === value
              ? "border-yellow-600 bg-yellow-50 font-semibold text-gray-900"
              : "border-gray-200 bg-white font-medium text-gray-700 hover:border-gray-300 hover:text-gray-900"
          }`}
        >
          {sectionLabel}
        </button>
      ))}
    </div>
  );
}

interface ActivityPage<T> {
  content: T[];
  totalElements: number;
}

interface InfiniteActivityListProps<T> {
  /** useInfiniteQuery 결과 중 목록에 필요한 값 */
  query: {
    data?: { pages: ActivityPage<T>[] };
    isLoading: boolean;
    hasNextPage: boolean;
    fetchNextPage: () => unknown;
    isFetchingNextPage: boolean;
    isFetchNextPageError: boolean;
  };
  getId: (item: T) => number;
  errorText: string;
  emptyText: string;
  renderCount: (count: number) => string;
  children: (items: T[]) => ReactNode;
}

/** 마이페이지 활동 목록 공통 틀 — 로딩·오류·빈 목록·전체 개수·더 보기 */
export function InfiniteActivityList<T>({
  query,
  getId,
  errorText,
  emptyText,
  renderCount,
  children,
}: InfiniteActivityListProps<T>) {
  const t = useTranslations("mypage.activity");
  const { data, isLoading, hasNextPage, isFetchingNextPage } = query;

  if (isLoading) return <Message text={t("loading")} />;
  // 더 보기 실패 시에도 isError가 true가 되므로, 첫 로딩 실패(data 없음)만 에러 화면을 보여준다.
  if (!data) return <Message text={errorText} tone="error" />;

  const items = uniqueBy(
    data.pages.flatMap((page) => page.content),
    getId,
  );
  if (items.length === 0) return <Message text={emptyText} />;

  return (
    <div className="flex flex-col gap-3">
      <span className="text-[13px] font-medium text-gray-700">
        {renderCount(data.pages[0].totalElements)}
      </span>
      {children(items)}
      {hasNextPage && (
        <div className="flex flex-col items-center gap-2">
          {query.isFetchNextPageError && !isFetchingNextPage && (
            <span className="text-[12px] text-red-500">
              {t("loadMoreError")}
            </span>
          )}
          <button
            type="button"
            onClick={() => query.fetchNextPage()}
            disabled={isFetchingNextPage}
            className="cursor-pointer rounded-full bg-gray-100 px-5 py-2 text-[13px] font-medium text-gray-700 transition-colors hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isFetchingNextPage ? t("loading") : t("loadMore")}
          </button>
        </div>
      )}
    </div>
  );
}
