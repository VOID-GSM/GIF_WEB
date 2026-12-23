"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { engagementQueryKeys } from "../model/queryKeys";
import { getMyLikedProjects } from "./engagementApi";

export function useGetMyLikedProjects() {
  return useInfiniteQuery({
    queryKey: engagementQueryKeys.myLikes,
    queryFn: ({ pageParam }) => getMyLikedProjects(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, _allPages, lastPageParam) =>
      lastPage.hasNext ? lastPageParam + 1 : undefined,
  });
}
