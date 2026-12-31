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
import {
  DeleteReportedItemModal,
  ReportManagementLayout,
} from "@/widgets/retrospective-report";

import ReportedCommentRow from "./ReportedCommentRow";

const PAGE_SIZE = 20;

// 신고된 회고록 댓글 관리 — 프로젝트 댓글 관리와 같은 권한(VOID·운영 계정)으로 쓴다.
// 신고가 쌓여도 자동 숨김은 없으므로 여기서 확인해 숨기거나 삭제한다.
export default function RetrospectiveCommentManagementView() {
  const { data: myInfo } = useGetMyInfo();
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<ReportedRetrospectiveComment | null>(
    null,
  );

  const query = useGetReportedRetrospectiveComments(
    { page, size: PAGE_SIZE },
    canManageComments(myInfo),
  );
  const { data, isPlaceholderData } = query;
  const comments = data?.content ?? [];

  const hideMutation = useHideRetrospectiveComment();
  const unhideMutation = useUnhideRetrospectiveComment();
  const deleteMutation = useDeleteRetrospectiveComment();

  // 삭제로 현재 페이지가 비면 남은 마지막 페이지로 옮긴다.
  if (data && comments.length === 0 && page > 1 && !isPlaceholderData) {
    const totalPages = Math.max(1, Math.ceil(data.totalElements / PAGE_SIZE));
    setPage(Math.min(page - 1, totalPages));
  }

  // 여러 건을 연달아 처리해도 요청 중인 항목마다 버튼을 막는다.
  const pendingIds = useMutationState({
    filters: { mutationKey: retrospectiveCommentMutationKeys.all, status: "pending" },
    select: (mutation) => mutation.state.variables as number,
  });

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    // 실패하면 모달을 열어 둬서 바로 다시 시도할 수 있게 한다.
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    });
  };

  return (
    <>
      <ReportManagementLayout
        title="회고록 댓글 신고 관리"
        description="신고된 회고록 댓글을 확인하고 숨기거나 삭제할 수 있습니다. 숨긴 댓글은 학생 화면의 댓글 목록과 댓글 수에서 빠집니다."
        itemLabel="댓글"
        page={page}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
        query={query}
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
      </ReportManagementLayout>

      {deleteTarget && (
        <DeleteReportedItemModal
          title="댓글을 삭제하시겠어요?"
          description="삭제한 댓글은 되돌릴 수 없으며 신고 목록에서도 사라집니다."
          isPending={deleteMutation.isPending}
          onConfirm={handleConfirmDelete}
          onClose={() => setDeleteTarget(null)}
        >
          <span className="font-medium text-gray-800">
            {deleteTarget.authorName}
          </span>
          : {deleteTarget.content}
        </DeleteReportedItemModal>
      )}
    </>
  );
}
