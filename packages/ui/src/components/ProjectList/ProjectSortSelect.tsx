"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

import Chevron from "../../svg/Chevron";
import { PROJECT_SORT_OPTIONS, type ProjectSort } from "./sortProjects";

interface ProjectSortSelectProps {
  value: ProjectSort;
  onChange: (value: ProjectSort) => void;
  // 앱마다 보여줄 정렬 기준 (기본: 전체)
  options?: readonly ProjectSort[];
}

// 프로젝트 정렬 기준 선택 — 학년 필터와 같은 알약 모양 드롭다운
export default function ProjectSortSelect({
  value,
  onChange,
  options = PROJECT_SORT_OPTIONS,
}: ProjectSortSelectProps) {
  const t = useTranslations("projectList.sort");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const close = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={`${t("label")}: ${t(value)}`}
        className="flex h-[40px] cursor-pointer items-center gap-2 rounded-[32px] border border-gray-300 bg-white pr-3 pl-4 text-[15px] font-medium text-gray-600 transition-colors hover:border-gray-400"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="h-4 w-4 text-gray-400"
        >
          <path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4" />
        </svg>
        {/* 좁은 툴바에서는 라벨을 숨기고 아이콘만 보인다 (aria-label 에 현재 정렬이 들어 있다) */}
        <span data-sort-label>{t(value)}</span>
        <Chevron
          direction={isOpen ? "up" : "down"}
          className="h-4 w-4 text-gray-400 transition-transform duration-200"
        />
      </button>

      {isOpen && (
        <ul
          role="listbox"
          aria-label={t("label")}
          className="absolute top-[calc(100%+6px)] right-0 z-20 min-w-full overflow-hidden rounded-[16px] border border-gray-100 bg-white shadow-new"
        >
          {options.map((option) => {
            const selected = option === value;
            return (
              <li key={option} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(option);
                    setIsOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left text-[15px] whitespace-nowrap transition-colors hover:bg-yellow-50 ${
                    selected ? "font-semibold text-gray-900" : "text-gray-600"
                  }`}
                >
                  {t(option)}
                  {selected && (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.4}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="h-4 w-4 text-yellow-800 dark:text-yellow-400"
                    >
                      <path d="m5 12 5 5 9-10" />
                    </svg>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
