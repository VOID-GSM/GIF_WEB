"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { engagementQueryKeys } from "../model/queryKeys";
import { getMyComments } from "./engagementApi";

export function useGetMyComments() {
  return useInfiniteQuery({
    queryKey: engagementQueryKeys.myComments,
    queryFn: ({ pageParam }) => getMyComments(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, _allPages, lastPageParam) =>
      lastPage.hasNext ? lastPageParam + 1 : undefined,
  });
}
