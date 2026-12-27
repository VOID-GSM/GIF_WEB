"use client";

import { useTranslations } from "next-intl";

export const GRADES = [1, 2] as const;

export type Grade = (typeof GRADES)[number];

interface GradeSelectorProps {
  grade: Grade;
  onGradeChange: (grade: Grade) => void;
  /** sm: 페이지 헤더 옆에 두는 작은 크기 */
  size?: "md" | "sm";
}

const SIZE_CLASS = {
  md: {
    container:
      "inline-flex gap-2 sm:gap-3 md:gap-5 rounded-full p-1 sm:p-1.5 md:p-2 bg-white shadow-new",
    button:
      "rounded-full px-4 sm:px-6 md:px-8 py-1 sm:py-1.5 md:py-2 text-sm sm:text-base md:text-xl font-medium transition-colors cursor-pointer text-gray-900",
  },
  sm: {
    container: "inline-flex gap-1 rounded-full p-1 bg-white shadow-sm",
    button:
      "rounded-full px-4 py-1.5 text-sm font-semibold transition-colors cursor-pointer text-gray-900",
  },
} as const;

const buttonActiveClass =
  "border border-yellow-400 bg-yellow-50 dark:border-yellow-500 dark:text-white";
const buttonInactiveClass = "border border-transparent";

export default function GradeSelector({
  grade,
  onGradeChange,
  size = "md",
}: GradeSelectorProps) {
  const t = useTranslations("grade");
  return (
    <div className={SIZE_CLASS[size].container}>
      {GRADES.map((g) => (
        <button
          key={g}
          type="button"
          aria-pressed={grade === g}
          onClick={() => onGradeChange(g)}
          className={`${SIZE_CLASS[size].button} ${grade === g ? buttonActiveClass : buttonInactiveClass}`}
        >
          {t("label", { grade: g })}
        </button>
      ))}
    </div>
  );
}
