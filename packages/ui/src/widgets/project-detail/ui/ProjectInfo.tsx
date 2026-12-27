"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";

import ProjectLogo from "../../../components/ProjectLogo/ProjectLogo";

// 비로그인·외부 사용자용 공개 응답에는 userId·학번이 없다.
interface ProjectInfoMember {
  userId?: number;
  name: string | null;
  studentNumber?: string;
  role: string;
}

export interface ProjectInfoTab {
  id: string;
  label: ReactNode;
  content: ReactNode;
}

interface ProjectInfoProps<TMember extends ProjectInfoMember> {
  project: {
    name: string;
    teamName: string;
    description: string;
    // true 면 description 이 AI 번역문 — 소개 제목 옆에 "AI 번역" 표시를 붙인다.
    descriptionTranslated?: boolean;
    logo: string;
    members: TMember[];
  };
  // 소개 탭 맨 위 AI 요약 슬롯 (없으면 생략)
  summary?: ReactNode;
  // 커버의 이름 아래 보조 정보 — 조회수·댓글 수, 학년 등
  meta?: ReactNode;
  // 커버 오른쪽 아래 버튼 — 좋아요·수정하기 등
  actions?: ReactNode;
  // 커버 아래쪽 링크(사이트) 칩
  links?: ReactNode;
  // 소개 탭 맨 아래에 붙는 내용 — 비로그인 안내 등
  children?: ReactNode;
  // 소개 뒤에 붙는 탭 — 제출·일정, 댓글 등
  tabs?: ProjectInfoTab[];
  // userId → 프로필 이미지 URL. 없거나 null 이면 이름 글자로 대신한다.
  memberImages?: Record<number, string | null | undefined>;
  // 팀원 클릭 핸들러 (예: admin 상세에서 MASTER 관리자가 팀장을 양도, client 에서 프로필 이동).
  // 전달되면 isMemberClickable 을 통과한 팀원이 클릭 가능해진다.
  onMemberClick?: (member: TMember) => void;
  // 클릭 가능한 팀원 판단. 기본값은 팀장 제외(양도 대상이 아니므로).
  isMemberClickable?: (member: TMember) => boolean;
}

const isNotLeader = (member: ProjectInfoMember) => member.role !== "LEADER";

const OVERVIEW_TAB = "overview";

// 프로젝트 상세 — 로고를 흐리게 깐 커버 + 탭(소개 / 그 외 탭). (admin·client 공용)
export default function ProjectInfo<TMember extends ProjectInfoMember>({
  project,
  summary,
  meta,
  actions,
  links,
  memberImages,
  onMemberClick,
  isMemberClickable = isNotLeader,
  children,
  tabs = [],
}: ProjectInfoProps<TMember>) {
  const t = useTranslations("projectDetail");
  const [activeTab, setActiveTab] = useState(OVERVIEW_TAB);

  // 팀장(LEADER)을 항상 팀원 목록 맨 앞에 표시 (양도 시 새 팀장이 앞으로 이동)
  const orderedMembers = [...project.members].sort(
    (a, b) => (b.role === "LEADER" ? 1 : 0) - (a.role === "LEADER" ? 1 : 0),
  );

  const allTabs: ProjectInfoTab[] = [
    { id: OVERVIEW_TAB, label: t("overview"), content: null },
    ...tabs,
  ];
  // 탭 목록이 바뀌어 현재 탭이 사라지면 소개로 돌아간다.
  const currentTab = allTabs.some((tab) => tab.id === activeTab)
    ? activeTab
    : OVERVIEW_TAB;

  return (
    <div className="flex flex-col">
      {/* 커버 — 로고를 크게 흐려 배경으로 깔고 그 위에 로고·이름·버튼을 얹는다 */}
      <section className="relative isolate overflow-hidden rounded-[24px] border border-gray-200 bg-background">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          {project.logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={project.logo}
              alt=""
              className="h-full w-full scale-125 object-cover opacity-70 blur-3xl saturate-150"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-background/0 via-background/45 to-background" />
        </div>

        <div className="flex flex-col gap-6 px-5 pt-16 pb-5 sm:px-8 sm:pt-20 sm:pb-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:gap-6">
            <div className="h-24 w-24 shrink-0 overflow-hidden rounded-[18px] border-2 border-white bg-white shadow-lg sm:h-[132px] sm:w-[132px] sm:rounded-[22px] dark:border-gray-200">
              <ProjectLogo
                src={project.logo}
                alt={project.name}
                className="h-full w-full object-cover"
                fallbackClassName="h-full w-full object-contain p-4"
              />
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:pb-1">
              <span className="w-fit rounded-full bg-white/80 px-2.5 py-0.5 text-[12px] font-semibold text-gray-700 backdrop-blur dark:bg-black/40">
                {project.teamName}
              </span>
              <h1 className="text-[28px] leading-tight font-bold tracking-[-0.8px] break-keep text-gray-900 sm:text-[38px]">
                {project.name}
              </h1>
              {meta && (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-medium text-gray-600">
                  {meta}
                </div>
              )}
            </div>

            {actions && (
              <div className="flex shrink-0 flex-wrap items-center gap-2 sm:pb-1">
                {actions}
              </div>
            )}
          </div>

          {/* links 가 아무것도 렌더하지 않으면(등록된 링크 없음) 줄 자체를 숨긴다 */}
          <div className="border-t border-gray-900/10 pt-4 empty:hidden dark:border-white/10">
            {links}
          </div>
        </div>
      </section>

      {/* 탭 */}
      <div
        role="tablist"
        className="mt-6 flex gap-1 overflow-x-auto overflow-y-hidden border-b border-gray-200 [scrollbar-width:none]"
      >
        {allTabs.map((tab) => {
          const isActive = tab.id === currentTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`relative -mb-px flex h-11 shrink-0 cursor-pointer items-center gap-1.5 border-b-2 px-3 text-[14px] font-semibold transition-colors ${
                isActive
                  ? "border-current text-gray-900"
                  : "border-transparent text-gray-400 hover:text-gray-700"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" className="pt-8">
        {currentTab === OVERVIEW_TAB ? (
          <div className="flex flex-col gap-10">
            {summary}

            <section className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <h2 className="text-[15px] font-semibold text-gray-900">
                  {t("description")}
                </h2>
                {project.descriptionTranslated && (
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-600">
                    {t("aiTranslated")}
                  </span>
                )}
              </div>
              <p className="w-full text-[15px] leading-[1.8] break-words whitespace-pre-wrap text-gray-700">
                {project.description}
              </p>
            </section>

            {/* 팀원 — 아바타 아래 이름이 붙는 작은 프로필 */}
            <section className="flex flex-col gap-4">
              <h2 className="flex items-center gap-1.5 text-[15px] font-semibold text-gray-900">
                {t("members")}
                <span className="font-medium text-gray-400 tabular-nums">
                  {orderedMembers.length}
                </span>
              </h2>
              <ul className="flex flex-wrap gap-x-2 gap-y-3">
                {orderedMembers.map((member, index) => {
                  const key = member.userId ?? `${member.name}-${index}`;
                  const isLeader = member.role === "LEADER";
                  const isClickable = onMemberClick && isMemberClickable(member);
                  const image =
                    member.userId !== undefined
                      ? memberImages?.[member.userId]
                      : undefined;
                  const content = (
                    <>
                      <MemberAvatar
                        name={member.name}
                        image={image}
                        isLeader={isLeader}
                      />
                      <span className="max-w-full truncate text-[13px] font-semibold text-gray-800">
                        {member.name ?? "-"}
                      </span>
                      <span
                        className={`text-[11px] tabular-nums ${
                          isLeader
                            ? "font-bold text-yellow-700"
                            : "text-gray-400"
                        }`}
                      >
                        {isLeader ? t("leader") : (member.studentNumber ?? "")}
                      </span>
                    </>
                  );
                  const itemClassName =
                    "flex w-[76px] flex-col items-center gap-1 rounded-[12px] px-1 py-2 text-center";

                  return (
                    <li key={key}>
                      {isClickable ? (
                        <button
                          type="button"
                          onClick={() => onMemberClick(member)}
                          title={member.studentNumber}
                          className={`${itemClassName} cursor-pointer transition-colors hover:bg-gray-100`}
                        >
                          {content}
                        </button>
                      ) : (
                        <div
                          className={itemClassName}
                          title={member.studentNumber}
                        >
                          {content}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>

            {children}
          </div>
        ) : (
          allTabs.find((tab) => tab.id === currentTab)?.content
        )}
      </div>
    </div>
  );
}

// 팀원 프로필 사진 — 없으면 이름 첫 글자. 팀장은 노란 테두리
function MemberAvatar({
  name,
  image,
  isLeader,
}: {
  name: string | null;
  image: string | null | undefined;
  isLeader: boolean;
}) {
  const ring = isLeader
    ? "ring-2 ring-yellow-400 ring-offset-2 ring-offset-background"
    : "";

  if (image) {
    return (
      // 외부 도메인(GitHub 아바타 등)이 섞여 있어 next/image 대신 img 를 쓴다.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt=""
        className={`h-12 w-12 shrink-0 rounded-full border border-gray-200 object-cover ${ring}`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gray-100 text-[16px] font-semibold text-gray-500 ${ring}`}
    >
      {name?.trim().slice(0, 1) ?? "?"}
    </span>
  );
}
