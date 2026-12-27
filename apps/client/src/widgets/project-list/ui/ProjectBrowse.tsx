"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import {
  ProjectListToolbar,
  ProjectSortSelect,
  sortProjects,
  useStoredViewMode,
  type ProjectSort,
} from "@repo/ui";

import {
  GRADES,
  useGetMyProject,
  useGetProjectList,
  useStoredGrade,
} from "@/entities/project";
import GradeFilter from "@/features/project-filter/ui/GradeFilter";
import { getEmptyMessageKey } from "@/features/project-filter/lib/getEmptyMessage";
import DeadlineCountdownCard from "@/widgets/dashboard/ui/DeadlineCountdownCard";
import NoticeBanner from "@/widgets/dashboard/ui/NoticeBanner";
import ScheduleTimelineCard from "@/widgets/dashboard/ui/ScheduleTimelineCard";
import ProfileSummaryCard from "@/widgets/dashboard/ui/ProfileSummaryCard";
import ProjectCollection from "@/widgets/project-list/ui/ProjectCollection";
import { useDebounce } from "@/shared/hooks/useDebounce";

export default function ProjectBrowse() {
  const t = useTranslations("project.list");
  // 마지막으로 선택한 학년을 복원한다 (확정 전엔 null → 초기 학년 깜빡임 방지)
  const { grade, setGrade } = useStoredGrade();
  const { viewMode, setViewMode } = useStoredViewMode();
  const [sort, setSort] = useState<ProjectSort>("name");
  // 검색어 — 입력이 멈추면(300ms) 서버 검색 API로 불러온다.
  const [keyword, setKeyword] = useState("");
  const searchKeyword = useDebounce(keyword.trim());
  const { data: myProjects } = useGetMyProject();
  const myProjectId = myProjects?.[0]?.id;

  const {
    data: projects,
    isPending,
    isError,
  } = useGetProjectList({
    grade: grade ?? GRADES[0],
    keyword: searchKeyword,
    enabled: grade !== null,
  });

  // 내 프로젝트도 다른 프로젝트와 같은 기준으로 정렬한다 (바로가기는 사이드바 "내 프로젝트")
  const visibleProjects = projects && sortProjects(projects, sort);

  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col gap-8 bg-background px-4 pt-2 pb-6 md:min-h-dvh md:pt-16 min-[900px]:gap-10 min-[900px]:py-10">
      <NoticeBanner />

      <section className="flex flex-col gap-5">
        <ProjectListToolbar
          title={t("title")}
          count={visibleProjects?.length}
          keyword={keyword}
          onKeywordChange={setKeyword}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        >
          {grade !== null && <GradeFilter value={grade} onChange={setGrade} />}
          <ProjectSortSelect value={sort} onChange={setSort} />
        </ProjectListToolbar>
        <ProjectCollection
          projects={visibleProjects}
          viewMode={viewMode}
          isPending={grade === null || isPending}
          isError={isError}
          errorMessage={t("loadError")}
          emptyMessage={
            searchKeyword ? t("searchEmpty") : t(getEmptyMessageKey(grade))
          }
          highlightId={myProjectId}
          highlightLabel={t("myTeam")}
          showSummary
        />
      </section>

      {/* 넓은 화면(1280px 이상)에서는 오른쪽 사이드바(RightSidebar)에 있는 카드들.
          그보다 좁으면 목록이 좁아지지 않도록 아래로 내린다 — 태블릿 폭에서는 2열 */}
      <div className="grid grid-cols-1 gap-4 min-[700px]:grid-cols-2 min-[1280px]:hidden">
        <div className="flex flex-col gap-4">
          <ProfileSummaryCard />
          <DeadlineCountdownCard />
        </div>
        <ScheduleTimelineCard />
      </div>
    </div>
  );
}
