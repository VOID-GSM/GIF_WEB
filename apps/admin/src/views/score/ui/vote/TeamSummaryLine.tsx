"use client";

import { useGetProjectSummary } from "@/entities/project";

// 팀 목록에서 어떤 작품인지 바로 알 수 있게 AI 요약을 한 줄로 보여준다. 없거나 실패하면 비운다.
export default function TeamSummaryLine({ projectId }: { projectId: number }) {
  const { data, isLoading, isError } = useGetProjectSummary(projectId);

  if (isLoading)
    return (
      <span
        className="mt-1 block h-3 w-2/3 animate-pulse rounded bg-gray-100"
        aria-hidden
      />
    );
  const text = typeof data === "string" ? data.replace(/\s+/g, " ").trim() : "";
  if (isError || !text) return null;

  return (
    <span
      title={text}
      className="line-clamp-1 text-[13px] text-gray-600 dark:text-gray-300"
    >
      <span className="mr-1.5 text-[11px] font-semibold text-gray-400">AI 요약</span>
      {text}
    </span>
  );
}
