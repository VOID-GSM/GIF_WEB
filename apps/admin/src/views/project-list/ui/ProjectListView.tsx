"use client";

import { useState } from "react";
import { useQueries } from "@tanstack/react-query";

import {
  ProjectListToolbar,
  ProjectSortSelect,
  sortProjects,
  useStoredViewMode,
  type ProjectSort,
} from "@repo/ui";

import {
  useGetFilteredProjects,
  useSearchProjectIds,
  useStoredGrade,
} from "@/entities/project";
import GradeFilter from "@/features/project-filter/ui/GradeFilter";
import StatusFilter from "@/features/project-filter/ui/StatusFilter";
import { useGetMyInfo } from "@/entities/mypage";
import { getForms } from "@/entities/form";
import { useGetAllProjectFieldAverages } from "@/entities/score";
import DeadlineCountdownCard from "@/widgets/dashboard/ui/DeadlineCountdownCard";
import NoticeBanner from "@/widgets/dashboard/ui/NoticeBanner";
import ScheduleTimelineCard from "@/widgets/dashboard/ui/ScheduleTimelineCard";
import ProfileSummaryCard from "@/widgets/dashboard/ui/ProfileSummaryCard";
import ProjectCollection from "@/widgets/project-list/ui/ProjectCollection";
import MyAssignmentNotice from "@/widgets/teacher-assign/ui/MyAssignmentNotice";
import { useDebounce } from "@/shared/hooks/useDebounce";

const SUBMISSION_OPTIONS = ["전체", "제출", "미제출"] as const;
const SCORE_OPTIONS = ["전체", "채점", "미채점"] as const;
type SubmissionStatus = (typeof SUBMISSION_OPTIONS)[number];
type ScoreStatus = (typeof SCORE_OPTIONS)[number];

export default function ProjectListView() {
  // 마지막으로 선택한 학년을 복원한다 (확정 전엔 null → 초기 학년 깜빡임 방지)
  const { grade, setGrade } = useStoredGrade();
  const { viewMode, setViewMode } = useStoredViewMode();
  const [sort, setSort] = useState<ProjectSort>("name");
  // 검색어 — 입력이 멈추면(300ms) 서버 검색 API로 맞는 프로젝트를 찾는다.
  const [keyword, setKeyword] = useState("");
  const searchKeyword = useDebounce(keyword.trim());
  const searchIds = useSearchProjectIds(searchKeyword);
  const { data: myInfo } = useGetMyInfo();
  const [submissionStatus, setSubmissionStatus] = useState<SubmissionStatus>("전체");
  const [scoreStatus, setScoreStatus] = useState<ScoreStatus>("전체");

  const {
    data: projects,
    isPending,
    isError,
  } = useGetFilteredProjects("all", grade !== null);
  const { data: fieldAverages } = useGetAllProjectFieldAverages();
  const scoredProjectIds = fieldAverages
    ? new Set(
        fieldAverages
          .filter((average) => average.grandTotalAverage > 0)
          .map((average) => average.projectId),
      )
    : undefined;

  // 담당 팀은 "담당" 배지를 붙이기 위해 찾는다 (바로가기는 사이드바 "담당 프로젝트")
  const myProject = myInfo?.adminTeam
    ? projects?.find((project) => project.teamName === myInfo.adminTeam)
    : undefined;
  // 제출 여부는 지금 보이는 학년의 프로젝트만 조회한다.
  const statusTargets = (projects ?? []).filter(
    (project) => project.grade === grade,
  );
  const formQueries = useQueries({
    queries: statusTargets.map((project) => ({
      queryKey: ["form", "list", project.id],
      queryFn: async () => (await getForms(project.id)).data,
    })),
  });
  // 양식을 불러온 프로젝트만 제출 여부를 담는다 (불러오는 중에는 "미제출"로 잘못 보이지 않도록)
  const submittedById = new Map<number, boolean>();
  statusTargets.forEach((project, index) => {
    const forms = formQueries[index]?.data;
    if (!forms) return;
    submittedById.set(
      project.id,
      forms.length > 0 && forms.every((form) => form.submitted),
    );
  });

  const matchesStatus = (projectId: number) => {
    const submitted = submittedById.get(projectId) === true;
    const scored = scoredProjectIds?.has(projectId) === true;
    if (submissionStatus === "제출" && !submitted) return false;
    if (submissionStatus === "미제출" && submitted) return false;
    if (scoreStatus === "채점" && !scored) return false;
    if (scoreStatus === "미채점" && scored) return false;
    return true;
  };

  // 전체 목록을 받아 선택 학년·검색어·제출·채점 필터로 거른 뒤 정렬한다
  const visibleProjects =
    projects &&
    sortProjects(
      projects.filter(
        (project) =>
          project.grade === grade &&
          (!searchIds || searchIds.has(project.id)) &&
          matchesStatus(project.id),
      ),
      sort,
    );

  const isFiltered = submissionStatus !== "전체" || scoreStatus !== "전체";
  const resetFilters = () => {
    setSubmissionStatus("전체");
    setScoreStatus("전체");
  };

  return (
    <div className="flex min-h-dvh flex-col gap-8 bg-background px-4 pt-16 pb-6 min-[900px]:gap-10 min-[900px]:py-10">
      <NoticeBanner />
      <MyAssignmentNotice />

      <section className="flex flex-col gap-5">
        <ProjectListToolbar
          title="프로젝트"
          count={visibleProjects?.length}
          keyword={keyword}
          onKeywordChange={setKeyword}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        >
          {grade !== null && <GradeFilter value={grade} onChange={setGrade} />}
          <ProjectSortSelect value={sort} onChange={setSort} />
          <StatusFilter
            value={submissionStatus}
            options={SUBMISSION_OPTIONS}
            onChange={setSubmissionStatus}
          />
          <StatusFilter
            value={scoreStatus}
            options={SCORE_OPTIONS}
            onChange={setScoreStatus}
          />
          {isFiltered && (
            <button
              type="button"
              onClick={resetFilters}
              className="h-[40px] cursor-pointer rounded-[32px] px-3 text-[14px] font-medium text-gray-500 transition-colors hover:text-gray-800"
            >
              초기화
            </button>
          )}
        </ProjectListToolbar>
        <ProjectCollection
          projects={visibleProjects}
          viewMode={viewMode}
          isPending={grade === null || isPending}
          isError={isError}
          myProjectId={myProject?.id}
          submittedById={submittedById}
          scoredIds={scoredProjectIds}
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
