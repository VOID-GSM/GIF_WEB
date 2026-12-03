"use client";

import { useQuery } from "@tanstack/react-query";

import { getNoticeTeachers } from "../api";

export const NOTICE_TEACHERS_QUERY_KEY = ["notice", "teachers"];

// 선생님 목록은 자주 바뀌지 않으므로 길게 캐시한다.
export function useGetNoticeTeachers(enabled = true) {
  return useQuery({
    queryKey: NOTICE_TEACHERS_QUERY_KEY,
    queryFn: getNoticeTeachers,
    enabled,
    staleTime: 5 * 60 * 1000,
  });
}
