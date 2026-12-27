"use client";

import { useTranslations } from "next-intl";

interface ProjectSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onFocus?: () => void;
  // 생략하면 "프로젝트명·팀명 검색"
  placeholder?: string;
  className?: string;
}

// 프로젝트명·팀명 검색 입력창 — 값만 올려주고 실제 검색은 사용하는 쪽에서 한다.
export default function ProjectSearchInput({
  value,
  onChange,
  onFocus,
  placeholder,
  className = "",
}: ProjectSearchInputProps) {
  const t = useTranslations("projectList");
  const label = placeholder ?? t("searchPlaceholder");

  return (
    <div className={`relative ${className}`}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-4 h-[18px] w-[18px] -translate-y-1/2 text-gray-400"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onFocus={onFocus}
        placeholder={label}
        aria-label={label}
        className={`h-[40px] w-full rounded-[32px] border border-gray-300 bg-white pl-11 text-[15px] text-gray-900 outline-none transition-colors placeholder:text-gray-400 hover:border-gray-400 focus:border-yellow-600 [&::-webkit-search-cancel-button]:hidden ${
          // 지우기 버튼이 있을 때만 오른쪽 자리를 비운다.
          value ? "pr-10" : "pr-4"
        }`}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label={t("clearSearch")}
          className="absolute top-1/2 right-3 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            aria-hidden="true"
            className="h-3.5 w-3.5"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}
