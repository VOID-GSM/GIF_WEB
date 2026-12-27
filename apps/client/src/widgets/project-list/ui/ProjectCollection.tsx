"use client";

import {
  PROJECT_GRID_CLASS,
  PROJECT_LIST_CLASS,
  ProjectListSkeleton,
  type ProjectViewMode,
} from "@repo/ui";

import {
  ProjectCard,
  ProjectListItem,
  type FilteredProject,
} from "@/entities/project";

interface ProjectCollectionProps {
  projects: FilteredProject[] | undefined;
  viewMode: ProjectViewMode;
  isPending: boolean;
  isError: boolean;
  errorMessage: string;
  emptyMessage: string;
  // 강조 라벨을 붙일 프로젝트 id 와 라벨 (예: 내 팀)
  highlightId?: number;
  highlightLabel?: string;
  // 리스트 보기에서 AI 한 줄 요약을 보여줄지 (교내 사용자만)
  showSummary?: boolean;
}

// 프로젝트 목록 본문 — 로딩·에러·빈 상태와 그리드/리스트 보기를 함께 다룬다.
export default function ProjectCollection({
  projects,
  viewMode,
  isPending,
  isError,
  errorMessage,
  emptyMessage,
  highlightId,
  highlightLabel,
  showSummary = false,
}: ProjectCollectionProps) {
  if (isPending) return <ProjectListSkeleton viewMode={viewMode} />;

  if (isError || !projects || projects.length === 0) {
    return (
      <div className="flex w-full items-center justify-center rounded-[16px] border border-dashed border-gray-300 py-20">
        <p className="text-[14px] text-gray-500">
          {isError ? errorMessage : emptyMessage}
        </p>
      </div>
    );
  }

  const getHighlight = (projectId: number) =>
    projectId === highlightId ? highlightLabel : undefined;

  if (viewMode === "list") {
    return (
      <div className={PROJECT_LIST_CLASS}>
        {projects.map((project) => (
          <ProjectListItem
            key={project.id}
            project={project}
            highlight={getHighlight(project.id)}
            showSummary={showSummary}
          />
        ))}
      </div>
    );
  }

  return (
    <div className={PROJECT_GRID_CLASS}>
      {projects.map((project) => (
        <ProjectCard
          key={project.id}
          project={project}
          highlight={getHighlight(project.id)}
        />
      ))}
    </div>
  );
}
