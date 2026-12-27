"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { ProjectLogo } from "@repo/ui";

import { CommentIcon, HeartIcon } from "@/shared/ui/EngagementIcons";

import type { FilteredProject } from "../model/types";
import ProjectSummaryPreview from "./ProjectSummaryPreview";

interface ProjectListItemProps {
  project: FilteredProject;
  highlight?: string;
  // AI 요약은 교내 사용자 전용 API — 비로그인·외부 사용자 목록에서는 끈다.
  showSummary?: boolean;
}

// 리스트 보기의 한 줄 — 로고 옆에 이름·AI 요약·부가 정보를 위에서 아래로 쌓는다.
export default function ProjectListItem({
  project,
  highlight,
  showSummary = false,
}: ProjectListItemProps) {
  const t = useTranslations("project.card");
  const tGrade = useTranslations("grade");

  return (
    <Link
      href={`/projects/${project.id}`}
      className={`flex gap-4 rounded-[14px] p-3 transition-colors hover:bg-gray-100 sm:p-4 ${
        highlight ? "bg-yellow-50" : ""
      }`}
    >
      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[14px] border border-gray-100 bg-gray-50 sm:h-[72px] sm:w-[72px]">
        <ProjectLogo
          src={project.logo}
          alt={project.name}
          className="h-full w-full object-cover"
          fallbackClassName="h-full w-full object-contain p-3"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
        <div className="flex min-w-0 items-center gap-2">
          <p className="truncate text-[16px] font-semibold tracking-[-0.4px] text-gray-900">
            {project.name}
          </p>
          {highlight && (
            <span className="shrink-0 rounded-full bg-yellow-400 px-2 py-0.5 text-[11px] font-bold text-gray-900">
              {highlight}
            </span>
          )}
        </div>

        {showSummary && (
          <ProjectSummaryPreview
            projectId={project.id}
          />
        )}

        <div className="flex min-w-0 items-center gap-1.5 text-[12px] font-medium text-gray-400">
          <span className="truncate">{project.teamName}</span>
          <span aria-hidden>·</span>
          <span className="shrink-0">
            {tGrade("label", { grade: project.grade })}
          </span>
          <span aria-hidden>·</span>
          <span className="flex shrink-0 items-center gap-1 tabular-nums" aria-label={t("likes")}>
            <HeartIcon
              filled={project.isLiked === true}
              className={`h-3 w-3 ${project.isLiked ? "text-yellow-700" : ""}`}
            />
            {project.likeCount.toLocaleString()}
          </span>
          <span className="flex shrink-0 items-center gap-1 tabular-nums" aria-label={t("comments")}>
            <CommentIcon className="h-3 w-3" />
            {project.commentCount.toLocaleString()}
          </span>
        </div>
      </div>
    </Link>
  );
}
