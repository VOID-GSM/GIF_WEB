"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { searchProjects } from "../api";

// 검색어에 맞는 프로젝트 id 집합. 목록·제출·채점 상태는 전체 목록으로 계산하고
// 검색은 그 위에 거르기만 하므로 id 만 돌려준다. 검색어가 비면 undefined(거르지 않음).
export function useSearchProjectIds(keyword: string) {
  const { data } = useQuery({
    queryKey: ["project", "filter", "search", "all", keyword],
    queryFn: async () => (await searchProjects(keyword)).data,
    enabled: keyword.length > 0,
    // 검색어를 바꾸는 동안 이전 결과를 유지해 목록이 비었다 찼다 하지 않게 한다.
    placeholderData: keepPreviousData,
  });

  if (!keyword || !data) return undefined;
  return new Set(data.map((project) => project.id));
}
