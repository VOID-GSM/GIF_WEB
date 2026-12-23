"use client";

import { useQuery } from "@tanstack/react-query";

import { getFormSubmissions } from "../api/api";

export const formSubmissionsQueryKey = (formId: number) =>
  ["form", "submissions", formId] as const;

// 양식별 전체 팀 제출 목록 — 서버가 선생님·학생회만 허용하므로 학생회일 때만 조회한다.
export function useGetFormSubmissions(
  formId: number,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: formSubmissionsQueryKey(formId),
    queryFn: () => getFormSubmissions(formId),
    enabled: Number.isFinite(formId) && (options?.enabled ?? true),
    retry: false,
  });
}
