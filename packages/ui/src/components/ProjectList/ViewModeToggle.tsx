"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";

import type { ProjectViewMode } from "./useStoredViewMode";

interface ViewModeToggleProps {
  value: ProjectViewMode;
  onChange: (value: ProjectViewMode) => void;
  className?: string;
}

const ICONS: Record<ProjectViewMode, ReactNode> = {
  grid: (
    <>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
    </>
  ),
  list: <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />,
};

// 프로젝트 목록 그리드/리스트 보기 전환
export default function ViewModeToggle({
  value,
  onChange,
  className = "",
}: ViewModeToggleProps) {
  const t = useTranslations("projectList");
  const modes: ProjectViewMode[] = ["grid", "list"];

  return (
    <div
      role="radiogroup"
      aria-label={t("viewMode")}
      className={`flex h-[40px] shrink-0 items-center gap-0.5 rounded-[32px] border border-gray-300 bg-white p-1 ${className}`}
    >
      {modes.map((mode) => {
        const selected = mode === value;
        return (
          <button
            key={mode}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={t(mode === "grid" ? "viewGrid" : "viewList")}
            title={t(mode === "grid" ? "viewGrid" : "viewList")}
            onClick={() => onChange(mode)}
            className={`flex h-full w-9 cursor-pointer items-center justify-center rounded-[28px] transition-colors ${
              selected
                ? "bg-yellow-300 text-gray-900"
                : "text-gray-400 hover:text-gray-700"
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-[18px] w-[18px]"
            >
              {ICONS[mode]}
            </svg>
          </button>
        );
      })}
    </div>
  );
}
