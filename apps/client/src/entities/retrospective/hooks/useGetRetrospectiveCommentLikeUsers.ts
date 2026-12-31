"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { getRetrospectiveCommentLikeUsers } from "../api/retrospectiveEngagementApi";
import { retrospectiveQueryKeys } from "../model/queryKeys";

// 댓글 좋아요한 사람 (댓글 작성자 전용) — 목록을 열 때마다 최신으로 다시 받도록 staleTime 0.
export function useGetRetrospectiveCommentLikeUsers(
  id: number,
  commentId: number,
  enabled = true,
) {
  return useInfiniteQuery({
    queryKey: retrospectiveQueryKeys.commentLikeUsers(id, commentId),
    queryFn: ({ pageParam }) =>
      getRetrospectiveCommentLikeUsers(id, commentId, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, _allPages, lastPageParam) =>
      lastPage.hasNext ? lastPageParam + 1 : undefined,
    staleTime: 0,
    enabled: enabled && Number.isFinite(id) && Number.isFinite(commentId),
  });
}
