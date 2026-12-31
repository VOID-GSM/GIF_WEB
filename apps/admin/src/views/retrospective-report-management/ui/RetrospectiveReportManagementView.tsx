"use client";

import { useState } from "react";
import { useMutationState } from "@tanstack/react-query";

import { canManageComments, useGetMyInfo } from "@/entities/mypage";
import {
  isRetrospectiveNotFound,
  retrospectiveReportMutationKeys,
  useDeleteRetrospective,
  useGetReportedRetrospectives,
  useHideRetrospective,
  useUnhideRetrospective,
  type ReportedRetrospective,
} from "@/entities/retrospective-report";
import {
  DeleteReportedItemModal,
  ReportManagementLayout,
} from "@/widgets/retrospective-report";

import ReportedRetrospectiveRow from "./ReportedRetrospectiveRow";

const PAGE_SIZE = 20;

// 신고된 회고록 글 관리 — 프로젝트 댓글 관리와 같은 권한(VOID·운영 계정)으로 쓴다.
// 신고가 쌓여도 자동 숨김은 없으므로 여기서 확인해 숨기거나 삭제한다.
export default function RetrospectiveReportManagementView() {
  const { data: myInfo } = useGetMyInfo();
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<ReportedRetrospective | null>(
    null,
  );

  const query = useGetReportedRetrospectives(
    { page, size: PAGE_SIZE },
    canManageComments(myInfo),
  );
  const { data, isPlaceholderData } = query;
  const retrospectives = data?.content ?? [];

  const hideMutation = useHideRetrospective();
  const unhideMutation = useUnhideRetrospective();
  const deleteMutation = useDeleteRetrospective();

  // 삭제로 현재 페이지가 비면 남은 마지막 페이지로 옮긴다.
  if (data && retrospectives.length === 0 && page > 1 && !isPlaceholderData) {
    const totalPages = Math.max(1, Math.ceil(data.totalElements / PAGE_SIZE));
    setPage(Math.min(page - 1, totalPages));
  }

  // 여러 건을 연달아 처리해도 요청 중인 항목마다 버튼을 막는다.
  const pendingIds = useMutationState({
    filters: { mutationKey: retrospectiveReportMutationKeys.all, status: "pending" },
    select: (mutation) => mutation.state.variables as number,
  });

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    // 실패하면 모달을 열어 둬서 바로 다시 시도할 수 있게 한다. 이미 지워진 글이면 닫는다.
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
      onError: (error) => {
        if (isRetrospectiveNotFound(error)) setDeleteTarget(null);
      },
    });
  };

  return (
    <>
      <ReportManagementLayout
        title="회고록 글 신고 관리"
        description="신고된 회고록을 확인하고 숨기거나 삭제할 수 있습니다. 숨긴 글은 작성자 본인에게만 보입니다."
        itemLabel="글"
        page={page}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
        query={query}
      >
        {retrospectives.map((retrospective) => (
          <ReportedRetrospectiveRow
            key={retrospective.id}
            retrospective={retrospective}
            isPending={pendingIds.includes(retrospective.id)}
            onHide={() => hideMutation.mutate(retrospective.id)}
            onUnhide={() => unhideMutation.mutate(retrospective.id)}
            onDelete={() => setDeleteTarget(retrospective)}
          />
        ))}
      </ReportManagementLayout>

      {deleteTarget && (
        <DeleteReportedItemModal
          title="회고록을 삭제하시겠어요?"
          description="북마크·좋아요·댓글·신고 내역도 함께 삭제되며 되돌릴 수 없습니다."
          isPending={deleteMutation.isPending}
          onConfirm={handleConfirmDelete}
          onClose={() => setDeleteTarget(null)}
        >
          <span className="font-medium text-gray-800">
            {deleteTarget.authorName ?? `작성자 #${deleteTarget.authorId}`}
          </span>
          : {deleteTarget.title || "제목 없음"}
        </DeleteReportedItemModal>
      )}
    </>
  );
}
