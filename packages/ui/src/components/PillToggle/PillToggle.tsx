"use client";

import type { ReactNode } from "react";

export interface PillToggleOption<T extends string | number> {
  value: T;
  label: ReactNode;
}

// md: 화면 폭에 따라 커지는 기본 크기, sm: 검색창·상태 칩과 나란히 놓는 40px 높이
export type PillToggleSize = "sm" | "md";

interface PillToggleProps<T extends string | number> {
  value: T;
  options: readonly PillToggleOption<T>[];
  onChange: (value: T) => void;
  size?: PillToggleSize;
  "aria-label"?: string;
}

const containerClass = "inline-flex w-fit items-center rounded-full bg-white";

// sm은 목록 상단 필터(ViewModeToggle 등)와 같은 외곽선·선택 색을 쓴다.
const containerSizeClass: Record<PillToggleSize, string> = {
  sm: "h-[40px] gap-0.5 border border-gray-300 p-1",
  md: "gap-2 p-1 shadow-new sm:gap-3 sm:p-1.5 md:gap-5 md:p-2",
};

const buttonBaseClass =
  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full font-medium transition-colors cursor-pointer";

const buttonSizeClass: Record<PillToggleSize, string> = {
  sm: "h-full px-3 text-[14px]",
  md: "border px-4 py-1 text-sm text-gray-900 sm:px-6 sm:py-1.5 sm:text-base md:px-8 md:py-2 md:text-xl",
};

const buttonActiveClass: Record<PillToggleSize, string> = {
  sm: "bg-yellow-300 text-gray-900",
  md: "border-yellow-400 bg-yellow-50 dark:border-yellow-500 dark:text-white",
};

const buttonInactiveClass: Record<PillToggleSize, string> = {
  sm: "text-gray-500 hover:text-gray-700",
  md: "border-transparent",
};

// 선택지가 적은 필터(학년·상 종류 등)를 한눈에 고르는 알약 모양 토글
export default function PillToggle<T extends string | number>({
  value,
  options,
  onChange,
  size = "md",
  "aria-label": ariaLabel,
}: PillToggleProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`${containerClass} ${containerSizeClass[size]}`}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={`${buttonBaseClass} ${buttonSizeClass[size]} ${
            option.value === value
              ? buttonActiveClass[size]
              : buttonInactiveClass[size]
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
