import type { Locale } from "@repo/i18n";

import type { GradeFilterValue } from "./types";

// 프로젝트 캐시 키 — 참여 지표(engagement) 등 다른 엔티티도 이 키로 같은 캐시를 갱신한다.
export const projectQueryKeys = {
  // 교내 사용자용 상세. 공개 상세(publicDetail)의 prefix 이기도 해서
  // detail(id) 로 무효화·갱신(setQueriesData)하면 두 캐시에 함께 반영된다.
  detail: (projectId: number) => ["project", "detail", projectId] as const,
  // 공개 상세 — 응답 형태(ProjectDetailResponse)가 달라 교내용 캐시와 키를 나눈다.
  // 언어마다 소개(description)가 원문/번역문으로 달라 lang 도 키에 넣는다.
  publicDetail: (projectId: number, lang: Locale) =>
    ["project", "detail", projectId, "public", lang] as const,
  // AI 요약 — 언어마다 원문/번역문이 달라 lang 도 키에 넣는다.
  summary: (projectId: number, lang: Locale) =>
    ["ai", "project", "summary", projectId, lang] as const,
  filters: () => ["project", "filter"] as const,
  filter: (grade: GradeFilterValue) => ["project", "filter", grade] as const,
  // 검색 결과도 filters() 아래에 둬서 좋아요·수정 시 목록 캐시와 함께 갱신된다.
  search: (keyword: string, grade: GradeFilterValue) =>
    ["project", "filter", "search", grade, keyword] as const,
};
