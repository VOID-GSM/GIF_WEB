"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";

import PillToggle, { type PillToggleSize } from "../PillToggle/PillToggle";

export const GRADES = [1, 2] as const;

export type Grade = (typeof GRADES)[number];

interface GradeSelectorProps {
  grade: Grade;
  onGradeChange: (grade: Grade) => void;
  size?: PillToggleSize;
  // 학년 이름 옆에 붙일 내용 (투표 완료 여부 등)
  renderBadge?: (grade: Grade) => ReactNode;
}

export default function GradeSelector({
  grade,
  onGradeChange,
  size,
  renderBadge,
}: GradeSelectorProps) {
  const t = useTranslations("grade");
  return (
    <PillToggle
      size={size}
      value={grade}
      onChange={onGradeChange}
      options={GRADES.map((g) => ({
        value: g,
        label: (
          <>
            {t("label", { grade: g })}
            {renderBadge?.(g)}
          </>
        ),
      }))}
    />
  );
}
