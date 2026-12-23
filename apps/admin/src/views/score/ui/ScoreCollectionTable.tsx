import Link from "next/link";
import type { ScoreVoteResultResponse } from "@/entities/score";

interface Props {
  isLoading: boolean;
  isError: boolean;
  rows: ScoreVoteResultResponse[];
}

const HEAD = "text-xs font-semibold text-[var(--color-gray-700)] dark:text-gray-100";
const COUNT_CELL = "w-16 shrink-0 px-3 text-center text-sm text-[var(--color-gray-600)] dark:text-gray-400";

// 득표 집계표 — 서버가 순위(총점 → 1등 표 → 2등 표) 순으로 정렬해 내려준 그대로 보여준다.
export default function ScoreCollectionTable({ isLoading, isError, rows }: Props) {
  if (isLoading) {
    return <p className="py-10 text-center text-gray-400">불러오는 중...</p>;
  }

  if (isError) {
    return <p className="py-10 text-center text-red-400">득표 집계를 불러오는 데 실패했습니다.</p>;
  }

  return (
    <div className="flex-1 min-h-0 overflow-x-auto overflow-y-auto">
      {/* 모바일에서는 가로 스크롤이 생기고, 좌측 순위·팀명이 먼저 보인다. */}
      <div className="min-w-[36rem]">
        <div className="flex items-center bg-[var(--color-yellow-50)] border-y border-[var(--color-yellow-600)] dark:bg-[#85782c] dark:border-yellow-500/20 h-9 sticky top-0 z-10">
          <div className={`w-16 sm:w-20 shrink-0 px-4 ${HEAD}`}>순위</div>
          <div className={`flex-1 min-w-[8rem] px-4 ${HEAD}`}>팀명</div>
          <div className={`w-20 shrink-0 px-3 text-center ${HEAD}`}>총점</div>
          <div className={`w-16 shrink-0 px-3 text-center ${HEAD}`}>1등</div>
          <div className={`w-16 shrink-0 px-3 text-center ${HEAD}`}>2등</div>
          <div className={`w-16 shrink-0 px-3 text-center ${HEAD}`}>3등</div>
        </div>
        {rows.length === 0 ? (
          <p className="py-10 text-center text-gray-400 text-sm">해당 학년에 등록된 팀이 없습니다.</p>
        ) : (
          rows.map((row) => (
            <div key={row.projectId} className="flex items-center min-h-11 py-1.5 border-t border-gray-100">
              <div className="w-16 sm:w-20 shrink-0 px-4 text-sm font-semibold text-[var(--color-gray-800)] dark:text-gray-200">
                {row.rank}
              </div>
              <div className="flex-1 min-w-[8rem] flex items-center gap-2 px-4 text-sm text-[var(--color-gray-800)] dark:text-gray-200">
                <Link
                  href={`/projects/${row.projectId}`}
                  className="min-w-0 truncate underline-offset-2 transition-colors hover:text-yellow-700 hover:underline"
                >
                  {row.teamName}
                </Link>
                {row.isTied && (
                  <span className="shrink-0 rounded-full border border-orange-400 bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-orange-600">
                    동점·협의 필요
                  </span>
                )}
              </div>
              <div className="w-20 shrink-0 px-3 text-center text-sm font-bold text-[var(--color-gray-900)] dark:text-white">
                {row.totalScore}
              </div>
              <div className={COUNT_CELL}>{row.firstCount}</div>
              <div className={COUNT_CELL}>{row.secondCount}</div>
              <div className={COUNT_CELL}>{row.thirdCount}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
