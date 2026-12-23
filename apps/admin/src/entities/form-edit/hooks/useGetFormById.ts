"use client";

import { useQuery } from "@tanstack/react-query";
import { getFormById } from "../api";

export function useGetFormById(formId: number) {
  return useQuery({
    queryKey: ["form", "by-id", formId] as const,
    queryFn: () => getFormById(formId),
    enabled: !!formId,
    retry: 1,
    // 수정 화면은 캐시의 항목 ID를 그대로 서버에 보내므로, 열 때마다 최신 데이터를 다시 받는다.
    refetchOnMount: "always",
  });
}
