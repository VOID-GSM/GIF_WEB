"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import {
  ProjectListToolbar,
  ProjectSortSelect,
  sortProjects,
  useStoredViewMode,
  type ProjectSort,
} from "@repo/ui";

import { useAuthSession } from "@/entities/auth";
import {
  GRADES,
  useGetProjectList,
  useStoredGrade,
} from "@/entities/project";
import GradeFilter from "@/features/project-filter/ui/GradeFilter";
import { getEmptyMessageKey } from "@/features/project-filter/lib/getEmptyMessage";
import {
  PUBLIC_HOME_PATH,
  REDIRECT_REASONS,
  SEARCH_PARAM_KEYS,
} from "@/shared/constants";
import ProjectCollection from "@/widgets/project-list/ui/ProjectCollection";
import ExternalProfileCard from "@/widgets/project-list/ui/ExternalProfileCard";
import SigninPromptCard from "@/widgets/project-list/ui/SigninPromptCard";
import { useDebounce } from "@/shared/hooks/useDebounce";

// proxy 가 외부 사용자를 재학생 전용 페이지에서 돌려보냈으면 한 번 안내하고 파라미터를 지운다.
function useRedirectReasonNotice() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reason = searchParams.get(SEARCH_PARAM_KEYS.REASON);
  const tAuth = useTranslations("auth");

  useEffect(() => {
    if (reason !== REDIRECT_REASONS.EXTERNAL_ONLY) return;
    toast.info(tAuth("studentOnly"), {
      id: REDIRECT_REASONS.EXTERNAL_ONLY,
    });
    router.replace(PUBLIC_HOME_PATH);
  }, [reason, router, tAuth]);
}

// 공개 프로젝트 목록 — 비로그인·외부 사용자도 학년별 프로젝트를 둘러볼 수 있다.
export default function PublicProjectListView() {
  const t = useTranslations("project.list");
  useRedirectReasonNotice();

  const { isGuest, isExternal } = useAuthSession();
  const { grade, setGrade } = useStoredGrade();
  const { viewMode, setViewMode } = useStoredViewMode();
  const [sort, setSort] = useState<ProjectSort>("name");
  // 검색어 — 입력이 멈추면(300ms) 서버 검색 API로 불러온다.
  const [keyword, setKeyword] = useState("");
  const searchKeyword = useDebounce(keyword.trim());
  const {
    data: projects,
    isPending,
    isError,
  } = useGetProjectList({
    grade: grade ?? GRADES[0],
    keyword: searchKeyword,
    enabled: grade !== null,
  });
  // 서버가 선택한 학년으로 거른 목록을 내려준다 (전체는 grade 없이 요청해 모든 학년을 받는다)
  const visibleProjects = projects && sortProjects(projects, sort);
  const emptyKey = getEmptyMessageKey(grade);

  const sideCard = isGuest ? (
    <SigninPromptCard />
  ) : isExternal ? (
    <ExternalProfileCard />
  ) : null;

  return (
    <div className="flex min-h-dvh w-full flex-col gap-8 bg-background px-4 pt-16 pb-6 min-[900px]:gap-10 min-[900px]:px-10 min-[900px]:py-10">
      {/* 오른쪽 칸을 두면 아래가 비어 보여서, 안내는 목록 위 가로 배너로 둔다 */}
      {sideCard}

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
          emptyMessage={searchKeyword ? t("searchEmpty") : t(emptyKey)}
          // AI 요약은 비로그인·외부 사용자도 조회할 수 있다 (GIF_SERVER#416)
          showSummary
        />
      </section>
    </div>
  );
}
