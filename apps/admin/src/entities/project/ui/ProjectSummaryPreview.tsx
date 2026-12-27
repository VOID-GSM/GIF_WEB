"use client";

import { useGetProjectSummary } from "../hooks/useGetProjectSummary";

interface ProjectSummaryPreviewProps {
  projectId: number;
}

// 리스트 행에 붙는 AI 요약 — 요약을 못 받으면 아무것도 그리지 않는다.
export default function ProjectSummaryPreview({
  projectId,
}: ProjectSummaryPreviewProps) {
  const { data: summary, isPending, isError } = useGetProjectSummary(projectId);

  if (isPending) {
    return (
      <span className="flex flex-col gap-1.5 py-0.5" aria-hidden>
        <span className="block h-3 w-11/12 animate-pulse rounded bg-gray-100" />
        <span className="block h-3 w-2/3 animate-pulse rounded bg-gray-100" />
      </span>
    );
  }
  if (isError || !summary?.trim()) return null;

  return (
    <p className="line-clamp-2 text-[14px] leading-[1.55] text-gray-600">
      {summary}
    </p>
  );
}
