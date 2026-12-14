import type { ReactNode } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import NameBadge from "../../../components/Badge/NameBadge";
import ProjectLogo from "../../../components/ProjectLogo/ProjectLogo";

// 비로그인·외부 사용자용 공개 응답에는 userId·학번이 없다.
interface ProjectInfoMember {
  userId?: number;
  name: string | null;
  studentNumber?: string;
  role: string;
}

interface ProjectInfoProps<TMember extends ProjectInfoMember> {
  project: {
    name: string;
    teamName: string;
    description: string;
    // true 면 description 이 AI 번역문 — 설명 위에 "AI 번역" 표시를 붙인다.
    descriptionTranslated?: boolean;
    logo: string;
    members: TMember[];
  };
  // 로고 영역과 설명 사이에 들어가는 AI 요약 배너 슬롯 (없으면 설명이 로고 바로 아래)
  summary?: ReactNode;
  // 팀원 배지 클릭 핸들러 (예: admin 상세에서 MASTER 관리자가 팀장을 양도).
  // 전달되면 팀원 배지가 클릭 가능해진다.
  onMemberClick?: (member: TMember) => void;
  // 팀원 배지를 링크로 만들 주소 (예: client 에서 팀원 프로필). undefined 를 돌려주면 링크 없이 렌더링한다.
  // onMemberClick 이 있으면 그쪽이 우선한다.
  getMemberHref?: (member: TMember) => string | undefined;
  // 팀원 프로필 이미지 — 전달되면 배지에 아바타를 붙인다 (이미지가 없으면 기본 프로필 이미지).
  getMemberImage?: (member: TMember) => string | null | undefined;
}

const toStudentNumber = (studentNumber?: string) =>
  studentNumber ? Number(studentNumber) : undefined;

// 읽기(잠금) 모드의 프로젝트 정보 영역 — 생성 페이지와 동일한 레이아웃 (admin·client 공용)
export default function ProjectInfo<TMember extends ProjectInfoMember>({
  project,
  summary,
  onMemberClick,
  getMemberHref,
  getMemberImage,
}: ProjectInfoProps<TMember>) {
  const t = useTranslations("projectDetail");
  const readonlyValue = "text-2xl text-gray-900 font-medium";

  // 팀장(LEADER)을 항상 팀원 목록 맨 앞에 표시 (양도 시 새 팀장이 앞으로 이동)
  const orderedMembers = [...project.members].sort(
    (a, b) =>
      (b.role === "LEADER" ? 1 : 0) - (a.role === "LEADER" ? 1 : 0),
  );

  return (
    <div className="flex flex-col">
      <section className="flex flex-col gap-6 sm:flex-row sm:gap-8">
        {/* 메인 목록 ProjectCard 로고 영역(224×112)과 같은 크기·비율로 맞춰 같은 로고가 똑같이 보이게 한다.
            border 는 이미지 영역을 1px씩 줄이므로 레이아웃에 영향 없는 ring 으로 테두리를 그린다 */}
        <div className="mx-auto h-[112px] w-[224px] shrink-0 overflow-hidden rounded-xl bg-gray-100 ring-1 ring-gray-200">
          <ProjectLogo
            src={project.logo}
            alt={project.name}
            className="h-full w-full object-cover"
            fallbackClassName="h-full w-full bg-white object-contain p-5"
          />
        </div>

        <div className="flex flex-1 flex-col gap-6">
          <div className="flex items-center gap-4">
            <span className="shrink-0 text-2xl font-medium text-gray-700">
              {t("projectName")}
            </span>
            <span className={readonlyValue}>{project.name}</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="shrink-0 text-2xl font-medium text-gray-700">
              {t("teamName")}
            </span>
            <span className={readonlyValue}>{project.teamName}</span>
          </div>

          <div className="flex items-start gap-4">
            <div className="flex h-9 shrink-0 items-center">
              <span className="text-2xl font-medium text-gray-700">{t("members")}</span>
            </div>
            <div className="flex flex-1 flex-wrap items-center gap-2">
              {orderedMembers.map((member, index) => {
                const key = member.userId ?? `${member.name}-${index}`;
                // 팀장(LEADER)은 양도 대상이 아니므로 클릭 가능한 버튼으로 렌더링하지 않는다.
                const isClickable = onMemberClick && member.role !== "LEADER";
                const href = onMemberClick ? undefined : getMemberHref?.(member);
                const avatar = getMemberImage
                  ? (getMemberImage(member) ?? null)
                  : undefined;
                if (href) {
                  return (
                    <Link
                      key={key}
                      href={href}
                      className="rounded-full transition-opacity hover:opacity-80"
                    >
                      <NameBadge
                        id={toStudentNumber(member.studentNumber)}
                        name={member.name ?? "-"}
                        isEditable={false}
                        avatar={avatar}
                        color={member.role === "LEADER" ? "yellow" : "gray"}
                      />
                    </Link>
                  );
                }
                return isClickable ? (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onMemberClick(member)}
                    className="cursor-pointer"
                  >
                    <NameBadge
                      id={toStudentNumber(member.studentNumber)}
                      name={member.name ?? "-"}
                      isEditable={false}
                      avatar={avatar}
                      color="gray"
                    />
                  </button>
                ) : (
                  <NameBadge
                    key={key}
                    id={toStudentNumber(member.studentNumber)}
                    name={member.name ?? "-"}
                    isEditable={false}
                    avatar={avatar}
                    color={member.role === "LEADER" ? "yellow" : "gray"}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* AI 요약 — 로고 영역과 33px 간격 */}
      {summary && <div className="mt-[33px]">{summary}</div>}

      {/* 프로젝트 설명 — 요약이 있으면 16px, 없으면 로고 영역과 56px 간격 */}
      <div className={`flex w-full flex-col gap-2 ${summary ? "mt-4" : "mt-14"}`}>
        {project.descriptionTranslated && (
          <span className="w-fit rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
            {t("aiTranslated")}
          </span>
        )}
        <p className="w-full break-words whitespace-pre-wrap font-medium leading-relaxed text-gray-700">
          {project.description}
        </p>
      </div>
    </div>
  );
}
