"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { engagementQueryKeys } from "../model/queryKeys";
import { getProjectLikeUsers } from "./engagementApi";

// 좋아요한 사람 (팀원 전용) — 목록을 열 때마다 최신으로 다시 받도록 staleTime 0.
export function useGetProjectLikeUsers(projectId: number, enabled = true) {
  return useInfiniteQuery({
    queryKey: engagementQueryKeys.likeUsers(projectId),
    queryFn: ({ pageParam }) => getProjectLikeUsers(projectId, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, _allPages, lastPageParam) =>
      lastPage.hasNext ? lastPageParam + 1 : undefined,
    staleTime: 0,
    enabled: enabled && Number.isFinite(projectId),
  });
}
