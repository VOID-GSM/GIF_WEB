"use client";

import type { ReactNode } from "react";

import ProjectListHeader from "./ProjectListHeader";
import ProjectSearchInput from "./ProjectSearchInput";
import ViewModeToggle from "./ViewModeToggle";
import type { ProjectViewMode } from "./useStoredViewMode";

interface ProjectListToolbarProps {
  title: string;
  // 지금 보이는 프로젝트 수 — 불러오기 전에는 생략한다.
  count?: number;
  keyword: string;
  onKeywordChange: (keyword: string) => void;
  viewMode: ProjectViewMode;
  onViewModeChange: (mode: ProjectViewMode) => void;
  // 학년·정렬·상태 필터 등 앱마다 다른 필터
  children?: ReactNode;
}

// 프로젝트 목록 상단 — 툴바 자신의 폭(컨테이너 쿼리)에 따라 놓인다.
// - 48rem 이상: 제목 · 검색창 · 필터 · 보기 전환을 한 줄에. 폭이 모자라면 검색창이 먼저 줄어든다
// - 48rem 미만: 1줄 제목 + 보기 전환(오른쪽 끝), 2줄 검색창 + 필터
//   28rem 미만에서는 정렬 라벨을 숨기고 아이콘만 남겨 2줄을 유지한다
// 48rem은 필터가 가장 많은 admin(학년·정렬·상태)도 한 줄에 들어가는 폭이다.
export default function ProjectListToolbar({
  title,
  count,
  keyword,
  onKeywordChange,
  viewMode,
  onViewModeChange,
  children,
}: ProjectListToolbarProps) {
  return (
    <div className="@container w-full">
      <div className="flex w-full flex-wrap items-center gap-x-3 gap-y-3 @min-[48rem]:flex-nowrap">
        <ProjectListHeader title={title} count={count} />
        <ViewModeToggle
          value={viewMode}
          onChange={onViewModeChange}
          className="order-2 ml-auto shrink-0 @min-[48rem]:order-3 @min-[48rem]:ml-0"
        />
        <div className="order-3 flex w-full min-w-0 flex-wrap items-center gap-2 @min-[48rem]:gap-3 [&>*:not(:first-child)]:shrink-0 @max-[28rem]:[&_[data-sort-label]]:sr-only @min-[48rem]:order-2 @min-[48rem]:w-auto @min-[48rem]:flex-1 @min-[48rem]:justify-end">
          <ProjectSearchInput
            value={keyword}
            onChange={onKeywordChange}
            className="min-w-[140px] flex-1 @min-[48rem]:min-w-[120px] @min-[48rem]:max-w-[360px]"
          />
          {children}
        </div>
      </div>
    </div>
  );
}
