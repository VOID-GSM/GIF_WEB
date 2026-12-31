"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { getRetrospectiveLikeUsers } from "../api/retrospectiveEngagementApi";
import { retrospectiveQueryKeys } from "../model/queryKeys";

// 기록 좋아요한 사람 (작성자 전용) — 목록을 열 때마다 최신으로 다시 받도록 staleTime 0.
export function useGetRetrospectiveLikeUsers(id: number, enabled = true) {
  return useInfiniteQuery({
    queryKey: retrospectiveQueryKeys.likeUsers(id),
    queryFn: ({ pageParam }) => getRetrospectiveLikeUsers(id, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, _allPages, lastPageParam) =>
      lastPage.hasNext ? lastPageParam + 1 : undefined,
    staleTime: 0,
    enabled: enabled && Number.isFinite(id),
  });
}
