"use client";

import { useEffect, useRef, useState } from "react";
import { Chevron } from "@repo/ui";
import type { VoteGrade } from "@/entities/score";

const GRADE_OPTIONS: { value: VoteGrade; label: string }[] = [
  { value: 1, label: "1학년" },
  { value: 2, label: "2학년" },
];

interface Props {
  grade: VoteGrade;
  onGradeChange: (grade: VoteGrade) => void;
}

// 순위 선정·득표 집계 화면이 함께 쓰는 학년 선택 드롭다운
export default function GradeDropdown({ grade, onGradeChange }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setIsOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const selectedLabel = GRADE_OPTIONS.find((o) => o.value === grade)?.label ?? "1학년";

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-1 w-fit py-[6.5px] px-[10px] rounded-[8px] text-[12px] border border-gray-500 text-gray-500 bg-white cursor-pointer dark:border-gray-600"
      >
        {selectedLabel}
        <Chevron className={`w-3 h-3 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>
      {isOpen && (
        <ul className="absolute top-full mt-1 left-0 z-20 bg-white rounded-lg shadow-[var(--shadow-new)] overflow-hidden min-w-[100px]">
          {GRADE_OPTIONS.map(({ value, label }) => (
            <li key={value}>
              <button
                type="button"
                onClick={() => {
                  onGradeChange(value);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-4 py-2 text-xs font-medium hover:bg-[var(--color-gray-100)] dark:hover:bg-gray-800 cursor-pointer ${
                  grade === value
                    ? "text-[var(--color-gray-900)] dark:text-white"
                    : "text-[var(--color-gray-600)] dark:text-gray-400"
                }`}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
