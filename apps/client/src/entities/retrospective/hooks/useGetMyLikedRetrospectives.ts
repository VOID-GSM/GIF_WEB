"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { getMyLikedRetrospectives } from "../api/retrospectiveApi";
import { retrospectiveQueryKeys } from "../model/queryKeys";

export function useGetMyLikedRetrospectives() {
  return useInfiniteQuery({
    queryKey: retrospectiveQueryKeys.myLikes,
    queryFn: ({ pageParam }) => getMyLikedRetrospectives(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, _allPages, lastPageParam) =>
      lastPage.hasNext ? lastPageParam + 1 : undefined,
  });
}
