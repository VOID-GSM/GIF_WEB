"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";

import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { useAuthSession } from "@/entities/auth";
import {
  GRADES,
  ProjectCard,
  useGetFilteredProjects,
  useStoredGrade,
} from "@/entities/project";
import GradeSegment from "@/features/project-filter/ui/GradeSegment";
import { getEmptyMessageKey } from "@/features/project-filter/lib/getEmptyMessage";
import {
  PUBLIC_HOME_PATH,
  REDIRECT_REASONS,
  SEARCH_PARAM_KEYS,
} from "@/shared/constants";
import SigninPromptCard from "@/widgets/project-list/ui/SigninPromptCard";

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

  const { isGuest } = useAuthSession();
  const { grade, setGrade } = useStoredGrade();
  const {
    data: projects,
    isPending,
    isError,
  } = useGetFilteredProjects(grade ?? GRADES[0], grade !== null);
  // 서버가 선택한 학년으로 거른 목록을 내려준다 (전체는 grade 없이 요청해 모든 학년을 받는다)
  // 전체를 볼 때 학년이 섞이므로 학년 순으로 정렬한다
  const visibleProjects = projects?.slice().sort((a, b) => a.grade - b.grade);
  const emptyKey = getEmptyMessageKey(grade);

  // 비로그인 사용자에게만 로그인 안내 카드를 보여준다.
  // 외부 사용자의 프로필·로그아웃은 마이페이지에 있으므로 목록 화면에서는 생략하고 목록을 넓게 쓴다.
  const sideCard = isGuest ? <SigninPromptCard /> : null;

  return (
    <div className="flex w-full flex-col gap-8 bg-background px-0 xl:flex-row xl:items-start xl:px-8">
      <div className="@container flex min-h-[calc(100dvh-3.5rem)] md:min-h-dvh min-w-0 flex-1 flex-col gap-8 px-4 pt-2 md:px-8 md:pt-16 xl:px-4 pb-10 xl:gap-10 xl:pt-14">
        {/* 제목 + 학년 선택 */}
        <div className="flex flex-col gap-6 @[600px]:flex-row @[600px]:items-end @[600px]:justify-between">
          <div className="flex flex-col gap-3">
            <h1 className="break-keep text-[30px] font-bold leading-tight tracking-[-0.03em] text-gray-900 sm:text-[36px]">
              {t("browseTitle")}
            </h1>
            <p className="break-keep text-[15px] leading-relaxed text-gray-500">
              {t("browseDesc")}
              {visibleProjects && visibleProjects.length > 0 && (
                <span className="ml-2 font-semibold text-gray-900">
                  {t("count", { count: visibleProjects.length })}
                </span>
              )}
            </p>
          </div>
          {grade !== null && (
            <div className="shrink-0">
              <GradeSegment value={grade} onChange={setGrade} />
            </div>
          )}
        </div>

        {/* 모바일에서는 안내 카드를 목록 위에 둔다 */}
        {sideCard && <div className="w-full xl:hidden">{sideCard}</div>}

        {grade === null || isPending ? (
          <p className="text-gray-500">{t("loading")}</p>
        ) : isError ? (
          <p className="text-gray-500">{t("loadError")}</p>
        ) : !visibleProjects || visibleProjects.length === 0 ? (
          <p className="w-full py-20 text-center text-gray-500">
            {t(emptyKey)}
          </p>
        ) : (
          <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(min(100%,224px),1fr))] gap-5">
            {/* 열 개수를 뷰포트가 아닌 컨테이너 폭 기준으로 정해, 사이드바·안내 카드가 있어도 카드가 224px 밑으로 좁아지지 않게 한다 */}
            {visibleProjects.map((project) => (
              <ProjectCard key={project.id} project={project} variant="fluid" />
            ))}
          </div>
        )}
      </div>

      {sideCard && (
        <aside className="sticky top-0 hidden w-[320px] shrink-0 flex-col gap-6 pt-14 xl:flex">
          {sideCard}
        </aside>
      )}
    </div>
  );
}
