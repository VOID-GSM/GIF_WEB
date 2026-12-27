import { useTranslations } from "next-intl";
import Link from "next/link";
import { ProjectLogo } from "@repo/ui";

import { CommentIcon, HeartIcon } from "@/shared/ui/EngagementIcons";

import type { FilteredProject } from "../model/types";

interface ProjectCardProps {
  project: FilteredProject;
  // 내 팀 등 카드 우상단에 강조할 라벨
  highlight?: string;
}

export default function ProjectCard({ project, highlight }: ProjectCardProps) {
  const t = useTranslations("project.card");
  const tGrade = useTranslations("grade");

  return (
    <Link
      href={`/projects/${project.id}`}
      className={`group flex aspect-square min-w-0 flex-col overflow-hidden rounded-[16px] border bg-white transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-new ${
        highlight ? "border-yellow-600" : "border-gray-200 hover:border-gray-300"
      }`}
    >
      {/* 카드 전체가 1:1 — 로고는 아래 이름 영역을 뺀 나머지를 채운다 */}
      <div className="relative min-h-0 w-full flex-1 overflow-hidden bg-gray-50">
        <ProjectLogo
          src={project.logo}
          alt={project.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          fallbackClassName="h-full w-full object-contain p-6"
        />
        <span className="absolute top-2.5 left-2.5 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
          {tGrade("label", { grade: project.grade })}
        </span>
        {highlight && (
          <span className="absolute top-2.5 right-2.5 rounded-full bg-yellow-400 px-2 py-0.5 text-[11px] font-bold text-gray-900">
            {highlight}
          </span>
        )}
      </div>

      <div className="flex shrink-0 flex-col gap-1 px-4 py-3">
        <p className="truncate text-[16px] font-semibold tracking-[-0.4px] text-gray-900">
          {project.name}
        </p>
        <div className="flex items-center justify-between gap-2">
          <p className="min-w-0 truncate text-[13px] font-medium text-gray-500">
            {project.teamName}
          </p>
          <div className="flex shrink-0 items-center gap-2.5 text-[12px] font-medium text-gray-400">
            <span className="flex items-center gap-1" aria-label={t("likes")}>
              <HeartIcon
                filled={project.isLiked === true}
                className={`h-3.5 w-3.5 ${project.isLiked ? "text-yellow-600" : ""}`}
              />
              {project.likeCount.toLocaleString()}
            </span>
            <span className="flex items-center gap-1" aria-label={t("comments")}>
              <CommentIcon className="h-3.5 w-3.5" />
              {project.commentCount.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
