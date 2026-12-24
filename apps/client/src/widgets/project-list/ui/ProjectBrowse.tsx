"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import {
  GRADES,
  ProjectCard,
  useGetFilteredProjects,
  useGetMyProject,
  useStoredGrade,
} from "@/entities/project";
import GradeFilter from "@/features/project-filter/ui/GradeFilter";
import { getEmptyMessageKey } from "@/features/project-filter/lib/getEmptyMessage";
import DeadlineCountdownCard from "@/widgets/dashboard/ui/DeadlineCountdownCard";
import NoticeBanner from "@/widgets/dashboard/ui/NoticeBanner";
import ScheduleTimelineCard from "@/widgets/dashboard/ui/ScheduleTimelineCard";
import MyProjectCard from "@/widgets/dashboard/ui/MyProjectCard";
import ProfileSummaryCard from "@/widgets/dashboard/ui/ProfileSummaryCard";

export default function ProjectBrowse() {
  const t = useTranslations("project.list");
  // 마지막으로 선택한 학년을 복원한다 (확정 전엔 null → 초기 학년 깜빡임 방지)
  const { grade, setGrade } = useStoredGrade();
  const { data: myProjects } = useGetMyProject();
  const myProjectId = myProjects?.[0]?.id;
  const [showAll, setShowAll] = useState(false);

  const {
    data: projects,
    isPending,
    isError,
  } = useGetFilteredProjects(grade ?? GRADES[0], grade !== null);
  // 서버가 선택한 학년으로 거른 목록을 내려준다 (전체는 grade 없이 요청해 모든 학년을 받는다)
  // 내가 속한 팀(프로젝트)을 맨 앞에 두고, 나머지는 학년 순으로 정렬한다
  const visibleProjects = projects?.slice().sort((a, b) => {
    const aMine = a.id === myProjectId ? 0 : 1;
    const bMine = b.id === myProjectId ? 0 : 1;
    return aMine - bMine || a.grade - b.grade;
  });
  const myProject = visibleProjects?.find(
    (project) => project.id === myProjectId,
  );
  const emptyKey = getEmptyMessageKey(grade);

  if (grade === null) {
    return (
      <div className="flex min-h-[calc(100dvh-3.5rem)] md:min-h-dvh flex-col items-start gap-12 bg-background px-4 py-10">
        <p className="text-gray-600">{t("loading")}</p>
      </div>
    );
  }

  return (
    <>
      {/* 모바일: 공지 배너 → 내 프로젝트 → 자세히 보기 → 제출 마감 → 진행 일정 순으로 세로 배치 */}
      <div className="flex min-h-[calc(100dvh-3.5rem)] md:min-h-dvh flex-col gap-8 bg-background px-4 pt-2 pb-6 md:pt-16 min-[900px]:hidden">
        <NoticeBanner />

        <GradeFilter value={grade} onChange={setGrade} />

        {isPending ? (
          <p className="text-gray-600">{t("loading")}</p>
        ) : isError ? (
          <p className="text-gray-600">{t("loadError")}</p>
        ) : (
          <>
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold text-gray-900">
                  {t("myProjects")}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAll((prev) => !prev)}
                  className="cursor-pointer text-[13px] font-medium text-gray-500"
                >
                  {showAll ? t("collapse") : t("showAll")}
                </button>
              </div>
              {myProject && <MyProjectCard project={myProject} />}
            </div>

            {showAll &&
              (!visibleProjects || visibleProjects.length === 0 ? (
                <p className="text-gray-600">{t(emptyKey)}</p>
              ) : (
                <div className="grid w-full grid-cols-[repeat(auto-fill,224px)] justify-start gap-6">
                  {visibleProjects.map((project) => (
                    <ProjectCard key={project.id} project={project} />
                  ))}
                </div>
              ))}
          </>
        )}

        <ProfileSummaryCard />
        <DeadlineCountdownCard />
        <ScheduleTimelineCard />
      </div>

      {/* 데스크톱: 공지 배너 + 학년 필터 + 전체 그리드 */}
      <div className="hidden min-h-[calc(100dvh-3.5rem)] md:min-h-dvh flex-col items-start gap-12 bg-background px-4 py-10 min-[900px]:flex">
        <NoticeBanner />

        <GradeFilter value={grade} onChange={setGrade} />

        {isPending ? (
          <p className="text-gray-600">{t("loading")}</p>
        ) : isError ? (
          <p className="text-gray-600">{t("loadError")}</p>
        ) : !visibleProjects || visibleProjects.length === 0 ? (
          <p className="w-full pt-70 text-center text-gray-600">
            {t(emptyKey)}
          </p>
        ) : (
          <div className="grid w-full max-w-[1000px] grid-cols-[repeat(auto-fill,224px)] justify-start gap-6">
            {visibleProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}