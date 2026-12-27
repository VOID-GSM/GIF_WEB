"use client";

import { useTranslations } from "next-intl";

import { GRADES, type GradeFilterValue } from "@/entities/project";

// 전체 → 1학년 → 2학년. 선택지가 셋뿐이라 드롭다운 대신 한 번에 보이는 세그먼트로 고른다.
const OPTIONS: readonly GradeFilterValue[] = ["all", ...GRADES];

interface GradeSegmentProps {
  value: GradeFilterValue;
  onChange: (grade: GradeFilterValue) => void;
}

export default function GradeSegment({ value, onChange }: GradeSegmentProps) {
  const t = useTranslations("grade");

  return (
    <div
      role="tablist"
      className="inline-flex rounded-full border border-gray-200 bg-white p-1"
    >
      {OPTIONS.map((option) => {
        const selected = option === value;
        return (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(option)}
            className={`h-9 cursor-pointer rounded-full px-4 text-[14px] font-semibold transition-colors ${
              selected
                ? "bg-gray-900 text-white dark:bg-yellow-600 dark:text-[#171717]"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            {option === "all" ? t("all") : t("label", { grade: option })}
          </button>
        );
      })}
    </div>
  );
}
