"use client";

import type { VoteGrade } from "@/entities/score";

const GRADES: VoteGrade[] = [1, 2];

interface Props {
  grade: VoteGrade;
  onGradeChange: (grade: VoteGrade) => void;
  /** 넘기면 학년 옆에 투표 완료 여부를 보여준다(순위 투표 탭). */
  doneGrades?: VoteGrade[];
}

// 학년이 둘뿐이라 드롭다운 대신 한눈에 보이는 토글로 고른다.
export default function GradeToggle({ grade, onGradeChange, doneGrades }: Props) {
  return (
    <div role="radiogroup" aria-label="학년 선택" className="inline-flex w-fit self-start rounded-xl bg-gray-100 p-1">
      {GRADES.map((g) => {
        const active = g === grade;
        const done = doneGrades?.includes(g);
        return (
          <button
            key={g}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onGradeChange(g)}
            className={`flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors cursor-pointer ${
              active
                ? "bg-white text-gray-900 shadow-sm dark:text-white"
                : "text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
            }`}
          >
            {g}학년
            {doneGrades && (
              <span className={`text-[11px] font-medium ${done ? "text-gray-500" : "text-[#d9b412]"}`}>
                {done ? "완료" : "미투표"}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
