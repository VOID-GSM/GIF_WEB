"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { useRouter } from "next/navigation";

import {
  Chevron,
  DeadlineStatusSection,
  FormListSection,
  ProjectInfo,
} from "@repo/ui";

import { useAuthSession } from "@/entities/auth";
import { useIncreaseProjectView } from "@/entities/engagement";
import { getDeadlineSummary, useGetForms } from "@/entities/form";
import {
  useGetMyProject,
  useGetPublicProject,
  type ProjectMember,
  type PublicProjectMember,
} from "@/entities/project";
import { canViewProfile, useUserProfileImages } from "@/entities/user";
import { useRequireLogin } from "@/features/auth-guard";
import { ProjectLikeUsersModal } from "@/features/like-user-list";
import { LikeButton } from "@/features/project-like";
import { CommentIcon, EyeIcon } from "@/shared/ui/EngagementIcons";

import AiSummarySection from "@/widgets/project-detail/ui/AiSummarySection";
import ProjectLinkSection from "@/widgets/project-detail/ui/ProjectLinkSection";
import ScheduleSection from "@/widgets/project-detail/ui/ScheduleSection";
import { ProjectCommentSection } from "@/widgets/project-comment";

interface ProjectDetailViewProps {
  projectId: number;
}

export default function ProjectDetailView({
  projectId,
}: ProjectDetailViewProps) {
  const t = useTranslations("project.detail");
  const router = useRouter();

  // 공개 페이지 — 비로그인·외부 사용자도 볼 수 있고, 팀 관리 영역은 재학생에게만 보인다.
  const { isGuest, canManageTeam } = useAuthSession();
  const requireLogin = useRequireLogin();

  const { data: project, isPending, isError } = useGetPublicProject(projectId);
  const { data: myProjects } = useGetMyProject({ enabled: canManageTeam });

  // 내 팀 여부 — 내 프로젝트 목록에 현재 상세 id가 포함되는지로 판단
  const isMine =
    canManageTeam && (myProjects?.some((p) => p.id === projectId) ?? false);

  const { data: forms } = useGetForms(projectId, { enabled: isMine });

  // 좋아요한 사람 목록 — 서버가 팀원에게만 열어 준다 (GIF_SERVER#521)
  const [isLikeUsersOpen, setIsLikeUsersOpen] = useState(false);

  // 팀원 프로필 사진 — 프로필 조회는 로그인 사용자만 가능하다.
  const memberIds = (project?.members ?? []).flatMap((member) =>
    member.userId !== undefined ? [member.userId] : [],
  );
  const memberImages = useUserProfileImages(memberIds, { enabled: !isGuest });

  // 조회수 — 프로젝트가 로드되면 projectId당 한 번만 집계 (StrictMode 이중 실행 방지)
  const { mutate: increaseView } = useIncreaseProjectView(projectId);
  const viewedProjectId = useRef<number | null>(null);
  const isLoaded = !!project;

  useEffect(() => {
    if (!isLoaded || viewedProjectId.current === projectId) return;
    viewedProjectId.current = projectId;
    increaseView();
  }, [isLoaded, projectId, increaseView]);

  const goToEdit = () => {
    const editPath = `/projects/${projectId}/edit`;
    requireLogin(() => router.push(editPath), editPath);
  };

  // 양식 클릭 — 제출했으면 수정/상세, 아니면 제출 페이지로 이동
  const goToForm = (formId: number) => {
    const form = forms?.find((f) => f.id === formId);
    const formPath = `/form/${formId}/${form?.submitted ? "edit" : "submit"}`;
    requireLogin(() => router.push(formPath), formPath);
  };

  // 팀원 배지 클릭 — 공개 프로필로 이동. 비로그인이면 로그인 후 그 프로필로 돌아온다.
  const goToMemberProfile = (member: ProjectMember | PublicProjectMember) => {
    const profilePath = `/users/${member.userId}`;
    requireLogin(() => router.push(profilePath), profilePath);
  };

  // 비로그인 상태에서 팀 관리 기능을 쓰려면 로그인 후 이 페이지로 돌아온다.
  const goToSignin = () => requireLogin(() => {});

  if (isPending || isError || !project) {
    return (
      <div className="flex min-h-[calc(100dvh-3.5rem)] md:min-h-dvh items-center justify-center bg-background px-4">
        <p className="text-[14px] text-gray-600">
          {isError ? t("loadError") : t("loading")}
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] justify-center bg-background px-4 pt-2 pb-16 md:min-h-dvh md:pt-16 min-[900px]:px-10 min-[900px]:pt-10">
      <div className="flex w-full min-w-0 max-w-[960px] flex-col">
        <button
          type="button"
          onClick={() => router.back()}
          className="-ml-2 mb-6 flex w-fit cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-[14px] font-medium text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800"
        >
          <Chevron direction="left" className="h-4 w-4" aria-hidden="true" />
          {t("back")}
        </button>

        <ProjectInfo
          project={project}
          memberImages={memberImages}
          links={
            // 링크 조회는 비로그인·외부 사용자도 가능하다 (GIF_SERVER#511). 추가·수정·삭제는 내 팀만.
            // 다른 팀은 등록된 링크가 있을 때만 노출된다.
            <ProjectLinkSection projectId={projectId} editable={isMine} />
          }
          actions={
            <>
              <LikeButton
                projectId={projectId}
                isLiked={project.isLiked}
                likeCount={project.likeCount}
                // 팀원은 숫자를 눌러 좋아요한 사람을 본다
                onShowLikeUsers={
                  isMine && project.likeCount > 0
                    ? () => setIsLikeUsersOpen(true)
                    : undefined
                }
              />
              {isMine && (
                <button
                  type="button"
                  onClick={goToEdit}
                  className="flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-gray-200 bg-white px-4 text-[13px] font-semibold text-gray-700 transition-colors hover:border-gray-300 hover:bg-gray-100"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="h-3.5 w-3.5"
                  >
                    <path d="M12 20h9M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4z" />
                  </svg>
                  {t("edit")}
                </button>
              )}
            </>
          }
          meta={
            // 참여 지표 — 조회수 · 댓글 수 (좋아요는 오른쪽 버튼)
            <div className="flex items-center gap-3 tabular-nums">
              <span
                className="flex items-center gap-1.5"
                aria-label={t("views")}
              >
                <EyeIcon className="h-4 w-4" />
                {project.viewCount.toLocaleString()}
              </span>
              <span
                className="flex items-center gap-1.5"
                aria-label={t("comments")}
              >
                <CommentIcon className="h-4 w-4" />
                {project.commentCount.toLocaleString()}
              </span>
            </div>
          }
          onMemberClick={goToMemberProfile}
          isMemberClickable={(member) => canViewProfile(member.accountType)}
          summary={
            // AI 요약 — 비로그인·외부 사용자도 조회 가능 (GIF_SERVER#416). 내 팀 프로젝트에는 생략
            !isMine ? (
              <AiSummarySection projectId={projectId} />
            ) : undefined
          }
          tabs={[
            // 마감현황 · 양식 목록 (좌) / 일정 캘린더 (우) — 내 팀일 때만
            ...(isMine
              ? [
                  {
                    id: "manage",
                    label: t("tabManage"),
                    content: (
                      <div className="flex flex-col gap-8 xl:flex-row xl:items-stretch xl:gap-8">
                        {/* 좌측: 일정(우측) 높이에 맞춰 늘어나고, 양식 목록이 남는 공간을 채우며 스크롤 */}
                        <div className="flex min-w-0 flex-1 flex-col gap-8 xl:min-h-0">
                          <DeadlineStatusSection
                            summary={getDeadlineSummary(forms ?? [])}
                          />
                          <FormListSection
                            forms={forms ?? []}
                            onFormClick={goToForm}
                          />
                        </div>
                        <ScheduleSection
                          projectId={projectId}
                          forms={forms ?? []}
                        />
                      </div>
                    ),
                  },
                ]
              : []),
            // 댓글 — 누구나 조회, 로그인 사용자만 작성
            {
              id: "comments",
              label: (
                <>
                  {t("tabComments")}
                  <span className="text-gray-400 tabular-nums">
                    {project.commentCount.toLocaleString()}
                  </span>
                </>
              ),
              content: <ProjectCommentSection projectId={projectId} />,
            },
          ]}
        >
          {/* 비로그인 — 우리 팀 프로젝트라면 로그인 후 관리할 수 있도록 안내 */}
          {isGuest && (
            <div className="flex flex-col gap-3 rounded-[16px] border border-gray-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[13px] leading-relaxed text-gray-500">
                {t("signinHint")}
              </p>
              <button
                type="button"
                onClick={goToSignin}
                className="h-9 shrink-0 cursor-pointer rounded-full bg-yellow-600 px-5 text-[13px] font-bold text-gray-900 transition-opacity hover:opacity-90"
              >
                {t("signin")}
              </button>
            </div>
          )}
        </ProjectInfo>

        {isLikeUsersOpen && (
          <ProjectLikeUsersModal
            projectId={projectId}
            onClose={() => setIsLikeUsersOpen(false)}
          />
        )}
      </div>
    </div>
  );
}
