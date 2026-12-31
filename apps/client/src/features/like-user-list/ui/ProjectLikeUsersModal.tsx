"use client";

import { useGetProjectLikeUsers } from "@/entities/engagement";

import LikeUserListModal from "./LikeUserListModal";

// 프로젝트 좋아요한 사람 — 그 프로젝트 팀원만 연다.
export default function ProjectLikeUsersModal({
  projectId,
  onClose,
}: {
  projectId: number;
  onClose: () => void;
}) {
  const query = useGetProjectLikeUsers(projectId);
  return <LikeUserListModal query={query} onClose={onClose} />;
}
