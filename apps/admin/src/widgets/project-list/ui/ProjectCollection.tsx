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
  // 담당 팀 프로젝트 id — "담당" 라벨을 붙인다
  myProjectId?: number;
  // 제출 여부 — 양식을 아직 불러오지 않은 프로젝트는 없다(칩을 그리지 않는다)
  submittedById: Map<number, boolean>;
  // 채점된 프로젝트 id — 평균 점수를 불러오지 못했으면 undefined
  scoredIds: Set<number> | undefined;
}

// 프로젝트 목록 본문 — 로딩·에러·빈 상태와 그리드/리스트 보기를 함께 다룬다.
export default function ProjectCollection({
  projects,
  viewMode,
  isPending,
  isError,
  myProjectId,
  submittedById,
  scoredIds,
}: ProjectCollectionProps) {
  if (isPending) return <ProjectListSkeleton viewMode={viewMode} />;

  if (isError || !projects || projects.length === 0) {
    return (
      <div className="flex w-full items-center justify-center rounded-[16px] border border-dashed border-gray-300 py-20">
        <p className="text-[14px] text-gray-500">
          {isError
            ? "프로젝트를 불러오지 못했습니다."
            : "조건에 맞는 프로젝트가 없습니다."}
        </p>
      </div>
    );
  }

  const getItemProps = (project: FilteredProject) => ({
    project,
    highlight: project.id === myProjectId ? "담당" : undefined,
    submitted: submittedById.get(project.id),
    scored: scoredIds?.has(project.id),
  });

  if (viewMode === "list") {
    return (
      <div className={PROJECT_LIST_CLASS}>
        {projects.map((project) => (
          <ProjectListItem key={project.id} {...getItemProps(project)} />
        ))}
      </div>
    );
  }

  return (
    <div className={PROJECT_GRID_CLASS}>
      {projects.map((project) => (
        <ProjectCard key={project.id} {...getItemProps(project)} />
      ))}
    </div>
  );
}
