"use client";

import type { ReactNode } from "react";

import { canManageComments, useGetMyInfo } from "@/entities/mypage";
import StatsTabs from "@/widgets/stats-tabs/ui/StatsTabs";

interface Props {
  title: string;
  description: string;
  /** 빈 목록·오류·개수 문구에 쓰는 이름 (예: "댓글") */
  itemLabel: string;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  /** 신고 목록 쿼리 결과 */
  query: {
    data?: { content: unknown[]; totalElements: number; hasNext: boolean };
    isLoading: boolean;
    isError: boolean;
    isPlaceholderData: boolean;
    isFetching: boolean;
    refetch: () => unknown;
  };
  /** 목록 항목(li) */
  children: ReactNode;
}

// 신고된 회고록 글·댓글 관리 화면의 공용 틀 — 권한 확인, 목록 상태, 페이지 이동을 맡는다.
export default function ReportManagementLayout({
  title,
  description,
  itemLabel,
  page,
  pageSize,
  onPageChange,
  query,
  children,
}: Props) {
  const {
    data: myInfo,
    isLoading: isMyInfoLoading,
    isError: isMyInfoError,
    refetch: refetchMyInfo,
  } = useGetMyInfo();
  const { data, isLoading, isError, isPlaceholderData, isFetching, refetch } =
    query;
  const totalElements = data?.totalElements ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalElements / pageSize));

  if (isMyInfoLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background">
        <p className="text-[13px] font-medium text-gray-400">불러오는 중</p>
      </div>
    );
  }

  if (isMyInfoError) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-background px-4">
        <p className="text-[13px] font-medium text-red-500">
          계정 정보를 불러오지 못했습니다.
        </p>
        <button
          type="button"
          onClick={() => refetchMyInfo()}
          className="h-8 cursor-pointer rounded-[8px] border border-gray-300 px-3 text-[12px] font-medium text-gray-700 transition-colors hover:bg-gray-100"
        >
          다시 시도
        </button>
      </div>
    );
  }

  if (!canManageComments(myInfo)) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background px-4">
        <p className="text-[13px] font-medium text-gray-400">
          이 페이지는 VOID 권한 계정만 접근할 수 있습니다.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-dvh w-full justify-center bg-background">
      <div className="flex h-full w-full max-w-4xl flex-col px-4 py-8">
        <StatsTabs />
        <div className="shrink-0 border-b border-gray-200 pb-4">
          <h1 className="text-[19px] font-semibold tracking-[-0.3px] text-gray-900">
            {title}
          </h1>
          <p className="mt-1 text-[13px] leading-relaxed text-gray-500">
            {description}
            {data && ` (신고된 ${itemLabel} ${totalElements}개)`}
          </p>
        </div>

        <div className="mt-3 min-h-0 flex-1 overflow-y-auto [scrollbar-color:var(--color-gray-300)_transparent] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-300 dark:[scrollbar-color:var(--color-gray-600)_transparent] dark:[&::-webkit-scrollbar-thumb]:bg-gray-600">
          {isLoading ? (
            <p className="py-16 text-center text-[13px] font-medium text-gray-400">
              불러오는 중
            </p>
          ) : isError && !data ? (
            <div className="flex flex-col items-center gap-3 py-16">
              <p className="text-center text-[13px] font-medium text-red-500">
                신고된 {itemLabel} 목록을 불러오지 못했습니다.
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                disabled={isFetching}
                className="h-8 cursor-pointer rounded-[8px] border border-gray-300 px-3 text-[12px] font-medium text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-wait disabled:opacity-40"
              >
                다시 시도
              </button>
            </div>
          ) : !data?.content.length ? (
            <p className="py-16 text-center text-[13px] font-medium text-gray-400">
              신고된 {itemLabel}이 없습니다.
            </p>
          ) : (
            <ul
              className={`flex flex-col gap-2.5 pb-4 transition-opacity ${
                isPlaceholderData ? "opacity-60" : ""
              }`}
            >
              {children}
            </ul>
          )}
        </div>

        {/* 다음 페이지 요청이 실패하면 data 가 비어 totalElements 가 0 이 되므로,
            2페이지 이상에서는 이전 페이지로 돌아갈 수 있게 버튼을 계속 보여 준다. */}
        {(totalElements > 0 || page > 1) && (
          <div className="flex shrink-0 items-center justify-center gap-3 border-t border-gray-200 pt-4">
            <button
              type="button"
              onClick={() => onPageChange(Math.max(1, page - 1))}
              disabled={page <= 1}
              className="h-8 cursor-pointer rounded-[8px] border border-gray-300 px-3 text-[12px] font-medium text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              이전
            </button>
            <span className="text-[13px] tabular-nums text-gray-600">
              {data ? `${page} / ${totalPages}` : page}
            </span>
            <button
              type="button"
              onClick={() => onPageChange(page + 1)}
              disabled={!data?.hasNext || isPlaceholderData}
              className="h-8 cursor-pointer rounded-[8px] border border-gray-300 px-3 text-[12px] font-medium text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              다음
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
