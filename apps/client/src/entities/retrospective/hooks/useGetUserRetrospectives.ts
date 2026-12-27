"use client";

import { useQuery } from "@tanstack/react-query";

import { getUserRetrospectives } from "../api/retrospectiveApi";
import { RETROSPECTIVE_QUERY_KEY } from "./useGetRetrospectives";

// 회고록 목록 키 아래에 둬서 북마크·수정 후 목록 무효화가 함께 반영되게 한다.
export function useGetUserRetrospectives(
  userId: number,
  { enabled = true }: { enabled?: boolean } = {},
) {
  const query = useQuery({
    queryKey: [...RETROSPECTIVE_QUERY_KEY, "user", userId],
    queryFn: () => getUserRetrospectives(userId),
    enabled,
  });

  return { ...query, data: query.data?.content ?? [] };
}
