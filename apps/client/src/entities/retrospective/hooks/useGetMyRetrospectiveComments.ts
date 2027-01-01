"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { getMyRetrospectiveComments } from "../api/retrospectiveEngagementApi";
import { retrospectiveQueryKeys } from "../model/queryKeys";

export function useGetMyRetrospectiveComments() {
  return useInfiniteQuery({
    queryKey: retrospectiveQueryKeys.myComments,
    queryFn: ({ pageParam }) => getMyRetrospectiveComments(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, _allPages, lastPageParam) =>
      lastPage.hasNext ? lastPageParam + 1 : undefined,
  });
}
