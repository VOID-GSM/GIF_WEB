"use client";

import { useGetRetrospectiveCommentLikeUsers } from "@/entities/retrospective";

import LikeUserListModal from "./LikeUserListModal";

// 회고록 댓글 좋아요한 사람 — 댓글 작성자만 연다.
export default function RetrospectiveCommentLikeUsersModal({
  retrospectiveId,
  commentId,
  onClose,
}: {
  retrospectiveId: number;
  commentId: number;
  onClose: () => void;
}) {
  const query = useGetRetrospectiveCommentLikeUsers(retrospectiveId, commentId);
  return <LikeUserListModal query={query} onClose={onClose} />;
}
