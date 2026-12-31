"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { getRetrospectiveComments } from "../api/retrospectiveEngagementApi";
import { retrospectiveQueryKeys } from "../model/queryKeys";

// 커서 기반 — 직전 응답의 nextCursor 를 다음 요청의 lastId 로 보낸다. null 이면 끝.
export function useGetRetrospectiveComments(id: number, enabled = true) {
  return useInfiniteQuery({
    queryKey: retrospectiveQueryKeys.comments(id),
    queryFn: ({ pageParam }) => getRetrospectiveComments(id, pageParam),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.hasNext && lastPage.nextCursor != null
        ? lastPage.nextCursor
        : undefined,
    enabled: enabled && Number.isFinite(id),
  });
}
