"use client";

import Link from "next/link";
import { ProjectLogo } from "@repo/ui";

import type { FilteredProject } from "../model/types";
import ProjectStatusChips from "./ProjectStatusChips";
import ProjectSummaryPreview from "./ProjectSummaryPreview";

interface ProjectListItemProps {
  project: FilteredProject;
  highlight?: string;
  submitted?: boolean;
  scored?: boolean;
}

// 리스트 보기의 한 줄 — 로고 옆에 이름·AI 요약·부가 정보를 쌓고, 제출·채점 상태는 오른쪽 위에 둔다.
export default function ProjectListItem({
  project,
  highlight,
  submitted,
  scored,
}: ProjectListItemProps) {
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
        <div className="flex min-w-0 items-center justify-between gap-3">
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
          <ProjectStatusChips submitted={submitted} scored={scored} />
        </div>

        <ProjectSummaryPreview
          projectId={project.id}
        />

        <div className="flex min-w-0 items-center gap-1.5 text-[12px] font-medium text-gray-400">
          <span className="truncate">{project.teamName}</span>
          <span aria-hidden>·</span>
          <span className="shrink-0">{project.grade}학년</span>
        </div>
      </div>
    </Link>
  );
}
