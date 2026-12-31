"use client";

import { useGetRetrospectiveLikeUsers } from "@/entities/retrospective";

import LikeUserListModal from "./LikeUserListModal";

// 회고록 좋아요한 사람 — 기록 작성자만 연다.
export default function RetrospectiveLikeUsersModal({
  retrospectiveId,
  onClose,
}: {
  retrospectiveId: number;
  onClose: () => void;
}) {
  const query = useGetRetrospectiveLikeUsers(retrospectiveId);
  return <LikeUserListModal query={query} onClose={onClose} />;
}
