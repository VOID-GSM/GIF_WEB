"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getFilteredProjects, searchProjects } from "../api";
import {
  LIST_ENGAGEMENT_KEYS,
  withEngagementDefaults,
} from "../model/engagement";
import { projectQueryKeys } from "../model/queryKeys";
import type { FilteredProject, GradeFilterValue } from "../model/types";

interface UseGetProjectListOptions {
  grade: GradeFilterValue;
  // 앞뒤 공백을 지운 검색어. 비어 있으면 학년별 목록(/filter)을 불러온다.
  keyword: string;
  enabled?: boolean;
}

// 메인·공개 목록용 — 검색어가 있으면 /search, 없으면 /filter.
// 검색어를 바꾸는 동안 이전 결과를 유지해 목록이 스켈레톤으로 깜빡이지 않게 한다.
export function useGetProjectList({
  grade,
  keyword,
  enabled = true,
}: UseGetProjectListOptions) {
  return useQuery({
    queryKey: keyword
      ? projectQueryKeys.search(keyword, grade)
      : projectQueryKeys.filter(grade),
    // 서버가 참여 지표를 빠뜨려도 카드·좋아요 캐시가 깨지지 않도록 정규화한다.
    queryFn: async () => {
      const { data } = keyword
        ? await searchProjects(keyword, grade)
        : await getFilteredProjects(grade);
      return data.map((project) =>
        withEngagementDefaults<FilteredProject>(project, LIST_ENGAGEMENT_KEYS),
      );
    },
    placeholderData: keepPreviousData,
    enabled,
  });
}
