"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { getMyLikedRetrospectiveComments } from "../api/retrospectiveEngagementApi";
import { retrospectiveQueryKeys } from "../model/queryKeys";

export function useGetMyLikedRetrospectiveComments() {
  return useInfiniteQuery({
    queryKey: retrospectiveQueryKeys.myCommentLikes,
    queryFn: ({ pageParam }) => getMyLikedRetrospectiveComments(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, _allPages, lastPageParam) =>
      lastPage.hasNext ? lastPageParam + 1 : undefined,
  });
}
