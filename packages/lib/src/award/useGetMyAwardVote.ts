"use client";

import { useQuery } from "@tanstack/react-query";

import { getMyAwardVote } from "./api";
import { awardQueryKeys } from "./queryKeys";

// MASTER가 투표자 유형·워스트상·기간을 바꾸면 화면에 곧바로 반영되도록 주기적으로 다시 불러온다.
const MY_VOTE_REFETCH_INTERVAL = 30_000;

export function useGetMyAwardVote({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: awardQueryKeys.myVote,
    queryFn: () => getMyAwardVote().then((res) => res.data),
    enabled,
    refetchInterval: MY_VOTE_REFETCH_INTERVAL,
    refetchOnWindowFocus: true,
  });
}
