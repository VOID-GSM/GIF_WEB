"use client";

import { useQuery } from "@tanstack/react-query";
import { useLocale } from "next-intl";

import { DEFAULT_LOCALE, isLocale } from "@repo/i18n";

import { projectQueryKeys } from "../model/queryKeys";
import { getProjectSummary } from "./projectApi";

// 현재 언어로 요청해 일본어 화면에서는 번역된 요약을 받는다.
// 언어를 바꿨을 때 이전 언어의 캐시가 보이지 않도록 queryKey 에 lang 을 넣는다.
export function useGetProjectSummary(
  projectId: number,
  options?: { enabled?: boolean },
) {
  const locale = useLocale();
  const lang = isLocale(locale) ? locale : DEFAULT_LOCALE;

  return useQuery({
    queryKey: projectQueryKeys.summary(projectId, lang),
    queryFn: () => getProjectSummary(projectId, lang),
    enabled: Number.isFinite(projectId) && (options?.enabled ?? true),
  });
}
