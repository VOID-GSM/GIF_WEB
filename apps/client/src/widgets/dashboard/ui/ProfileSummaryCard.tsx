"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Logout } from "@repo/ui";
import { useGetMyInfo, useGetMypage } from "@/entities/mypage";
import { useGetMyProject, useGetProject } from "@/entities/project";
import { useLogout } from "@/features/logout";
import { StudentCouncilBadge } from "@/entities/user";

const CLIENT_ROLES = ["LEADER", "MEMBER"];

export default function ProfileSummaryCard() {
  const t = useTranslations("dashboard.profile");
  const handleLogout = useLogout();
  const { data, isLoading, isError } = useGetMyInfo();
  // 프로필 이미지는 마이페이지 응답에만 있다 — 마이페이지에서 바꾸면 같은 캐시가 갱신돼 바로 반영된다.
  const { data: mypage } = useGetMypage();
  const profileImageUrl = mypage?.profileImageUrl;
  const { data: myProjects, isLoading: isProjectsLoading } = useGetMyProject();
  const projectId = data?.projectId || myProjects?.[0]?.id;
  const hasProjectId = Number.isFinite(projectId);
  const { data: projectDetail, isLoading: isProjectDetailLoading } =
    useGetProject(projectId ?? NaN);

  // 소속 팀과 역할은 프로젝트 상세의 최신 멤버 정보를 우선 사용한다.
  const teamName = projectDetail?.teamName ?? myProjects?.[0]?.teamName ?? "";

  const currentProjectRole = projectDetail?.members.find(
    (member) => member.userId === data?.userId,
  )?.role;
  const displayRole = currentProjectRole ?? data?.clientRole;
  const role = displayRole
    ? CLIENT_ROLES.includes(displayRole)
      ? t(`role.${displayRole}`)
      : displayRole
    : null;

  const loading =
    isLoading || isProjectsLoading || (hasProjectId && isProjectDetailLoading);
  const name = data?.name ?? "";

  const subtitle = [teamName || t("noTeam"), role].filter(Boolean).join(" · ");

  return (
    <section className="flex w-full items-center gap-3 rounded-[16px] border border-gray-200 bg-white p-4">
      {loading ? (
        <div className="flex flex-1 items-center gap-3" aria-busy="true">
          <div className="h-11 w-11 animate-pulse rounded-full bg-gray-100" />
          <div className="flex flex-1 flex-col gap-2">
            <div className="h-4 w-1/3 animate-pulse rounded bg-gray-100" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-gray-100" />
          </div>
        </div>
      ) : isError ? (
        <p className="flex-1 text-[14px] text-red-500">{t("loadError")}</p>
      ) : (
        <>
          <div
            aria-hidden
            className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-100 text-[16px] font-semibold text-gray-700"
          >
            {profileImageUrl ? (
              // 서버 업로드 이미지·GitHub 아바타 등 출처가 다양해 next/image 대신 img 를 쓴다
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profileImageUrl}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              name.charAt(0) || "?"
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <div className="flex min-w-0 items-center gap-1.5">
              <h2 className="truncate text-[16px] font-semibold tracking-[-0.4px] text-gray-900">
                {name || "-"}
              </h2>
              {data?.studentCouncil === true && <StudentCouncilBadge />}
            </div>
            <p className="truncate text-[13px] text-gray-500">{subtitle}</p>
          </div>
        </>
      )}

      <div className="flex shrink-0 items-center gap-0.5">
        <Link
          href="/mypage"
          aria-label={t("mypage")}
          title={t("mypage")}
          className="flex h-9 w-9 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-[18px] w-[18px]"
          >
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21a8 8 0 0 1 16 0" />
          </svg>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          aria-label={t("logout")}
          title={t("logout")}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
        >
          <Logout className="h-[14px] w-[16px]" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
