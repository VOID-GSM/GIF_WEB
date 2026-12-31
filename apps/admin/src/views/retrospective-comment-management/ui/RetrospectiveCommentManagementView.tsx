"use client";

import { useState } from "react";
import { useMutationState } from "@tanstack/react-query";

import { canManageComments, useGetMyInfo } from "@/entities/mypage";
import {
  retrospectiveCommentMutationKeys,
  useDeleteRetrospectiveComment,
  useGetReportedRetrospectiveComments,
  useHideRetrospectiveComment,
  useUnhideRetrospectiveComment,
  type ReportedRetrospectiveComment,
} from "@/entities/retrospective-comment";

import StatsTabs from "@/widgets/stats-tabs/ui/StatsTabs";

import DeleteReportedCommentModal from "./DeleteReportedCommentModal";
import ReportedCommentRow from "./ReportedCommentRow";

const PAGE_SIZE = 20;

// 신고된 회고록 댓글 관리 — 프로젝트 댓글 관리와 같은 권한(VOID·운영 계정)으로 쓴다.
// 신고가 쌓여도 자동 숨김은 없으므로 여기서 확인해 숨기거나 삭제한다.
export default function RetrospectiveCommentManagementView() {
  const {
    data: myInfo,
    isLoading: isMyInfoLoading,
    isError: isMyInfoError,
    refetch: refetchMyInfo,
  } = useGetMyInfo();
  const canManage = canManageComments(myInfo);

  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] =
    useState<ReportedRetrospectiveComment | null>(null);

  const {
    data,
    isLoading: isCommentsLoading,
    isError,
    isPlaceholderData,
    isFetching,
    refetch,
  } = useGetReportedRetrospectiveComments({ page, size: PAGE_SIZE }, canManage);

  const hideMutation = useHideRetrospectiveComment();
  const unhideMutation = useUnhideRetrospectiveComment();
  const deleteMutation = useDeleteRetrospectiveComment();

  const totalElements = data?.totalElements ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalElements / PAGE_SIZE));
  const comments = data?.content ?? [];

  // 삭제로 현재 페이지가 비면 남은 마지막 페이지로 옮긴다.
  if (data && comments.length === 0 && page > 1 && !isPlaceholderData) {
    setPage(Math.min(page - 1, totalPages));
  }

  // 여러 댓글을 연달아 처리해도 요청 중인 댓글마다 버튼을 막는다.
  const pendingIds = useMutationState({
    filters: {
      mutationKey: retrospectiveCommentMutationKeys.all,
      status: "pending",
    },
    select: (mutation) => mutation.state.variables as number,
  });

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    // 실패하면 모달을 열어 둬서 바로 다시 시도할 수 있게 한다.
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    });
  };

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

  if (!canManage) {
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
            회고록 신고 관리
          </h1>
          <p className="mt-1 text-[13px] leading-relaxed text-gray-500">
            학생이 신고한 회고록 댓글을 확인하고 숨기거나 삭제할 수 있습니다.
            숨긴 댓글은 학생 화면의 댓글 목록과 댓글 수에서 빠집니다.
            {data && ` (신고된 댓글 ${totalElements}개)`}
          </p>
        </div>

        <div className="mt-3 min-h-0 flex-1 overflow-y-auto [scrollbar-color:var(--color-gray-300)_transparent] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-300 dark:[scrollbar-color:var(--color-gray-600)_transparent] dark:[&::-webkit-scrollbar-thumb]:bg-gray-600">
          {isCommentsLoading ? (
            <p className="py-16 text-center text-[13px] font-medium text-gray-400">
              불러오는 중
            </p>
          ) : isError && !data ? (
            <div className="flex flex-col items-center gap-3 py-16">
              <p className="text-center text-[13px] font-medium text-red-500">
                신고된 댓글 목록을 불러오지 못했습니다.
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
          ) : comments.length === 0 ? (
            <p className="py-16 text-center text-[13px] font-medium text-gray-400">
              신고된 댓글이 없습니다.
            </p>
          ) : (
            <ul
              className={`flex flex-col gap-2.5 pb-4 transition-opacity ${
                isPlaceholderData ? "opacity-60" : ""
              }`}
            >
              {comments.map((comment) => (
                <ReportedCommentRow
                  key={comment.id}
                  comment={comment}
                  isPending={pendingIds.includes(comment.id)}
                  onHide={() => hideMutation.mutate(comment.id)}
                  onUnhide={() => unhideMutation.mutate(comment.id)}
                  onDelete={() => setDeleteTarget(comment)}
                />
              ))}
            </ul>
          )}
        </div>

        {/* 다음 페이지 요청이 실패하면 data 가 비어 totalElements 가 0 이 되므로,
            2페이지 이상에서는 이전 페이지로 돌아갈 수 있게 버튼을 계속 보여 준다. */}
        {(totalElements > 0 || page > 1) && (
          <div className="flex shrink-0 items-center justify-center gap-3 border-t border-gray-200 pt-4">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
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
              onClick={() => setPage((p) => p + 1)}
              disabled={!data?.hasNext || isPlaceholderData}
              className="h-8 cursor-pointer rounded-[8px] border border-gray-300 px-3 text-[12px] font-medium text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              다음
            </button>
          </div>
        )}
      </div>

      {deleteTarget && (
        <DeleteReportedCommentModal
          comment={deleteTarget}
          isPending={deleteMutation.isPending}
          onConfirm={handleConfirmDelete}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
