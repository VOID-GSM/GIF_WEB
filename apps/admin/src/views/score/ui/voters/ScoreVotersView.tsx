"use client";

import { useMemo, useState } from "react";
import { useGetMyInfo } from "@/entities/mypage";
import { useGetScoreVoters, type ScoreVoterListResponse, type ScoreVoterResponse } from "@/entities/score";
import ScorePageLayout from "../ScorePageLayout";
import ScoreCard from "../ScoreCard";
import { canViewScoreResults } from "../permissions";
import { formatVotedAt } from "./formatVotedAt";

type Filter = "all" | "pending";

interface TeacherRow {
  userId: number;
  name: string | null;
  grade1?: ScoreVoterResponse;
  grade2?: ScoreVoterResponse;
  pendingCount: number;
}

// 두 학년 응답을 선생님 한 줄로 합친다. 한쪽 학년 목록에만 있는 계정(역할을 잃었지만 표가 남은 계정 등)도 넣는다.
function mergeTeachers(grade1?: ScoreVoterListResponse, grade2?: ScoreVoterListResponse): TeacherRow[] {
  const byId = new Map<number, TeacherRow>();
  for (const [key, list] of [["grade1", grade1], ["grade2", grade2]] as const) {
    for (const t of list?.teachers ?? []) {
      const row = byId.get(t.userId) ?? { userId: t.userId, name: t.name, pendingCount: 0 };
      row[key] = t;
      row.name ??= t.name;
      byId.set(t.userId, row);
    }
  }
  const rows = [...byId.values()];
  for (const row of rows) {
    row.pendingCount = [row.grade1, row.grade2].filter((v) => v && !v.voted).length;
  }
  // 아직 안 한 학년이 많은 선생님 먼저, 그다음 이름 순(이름 없으면 맨 뒤)
  return rows.sort(
    (a, b) =>
      b.pendingCount - a.pendingCount ||
      (a.name === null ? 1 : b.name === null ? -1 : a.name.localeCompare(b.name, "ko")) ||
      a.userId - b.userId,
  );
}

// "투표 현황" 탭 — 아이디어 페스티벌 담당(MASTER)만 학년별로 어떤 선생님이 투표했는지 본다.
// 서버는 누가 어느 팀을 골랐는지는 내려주지 않으므로 투표 여부·마지막 저장 시각만 보여준다.
export default function ScoreVotersView() {
  const [filter, setFilter] = useState<Filter>("all");
  const { data: myInfo, isLoading: isMyInfoLoading } = useGetMyInfo();
  const canView = canViewScoreResults(myInfo);

  const grade1 = useGetScoreVoters(1, canView);
  const grade2 = useGetScoreVoters(2, canView);
  const rows = useMemo(() => mergeTeachers(grade1.data, grade2.data), [grade1.data, grade2.data]);
  const visibleRows = filter === "pending" ? rows.filter((r) => r.pendingCount > 0) : rows;
  const pendingTeachers = rows.filter((r) => r.pendingCount > 0).length;

  function renderBody() {
    if (isMyInfoLoading || (canView && (grade1.isLoading || grade2.isLoading))) {
      return <p className="py-16 text-center text-sm text-gray-400">불러오는 중...</p>;
    }
    if (!canView) {
      return (
        <ScoreCard>
          <p className="py-10 text-center text-sm text-gray-500">투표 현황은 아이디어 페스티벌 담당 선생님만 볼 수 있습니다.</p>
        </ScoreCard>
      );
    }
    if (grade1.isError || grade2.isError) {
      return <p className="py-16 text-center text-sm text-red-400">투표 현황을 불러오지 못했습니다. 새로고침해 주세요.</p>;
    }
    if (rows.length === 0) {
      return (
        <ScoreCard>
          <p className="py-10 text-center text-sm text-gray-500">투표할 수 있는 선생님이 없습니다.</p>
        </ScoreCard>
      );
    }

    return (
      <>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <GradeProgress grade={1} data={grade1.data} />
          <GradeProgress grade={2} data={grade2.data} />
        </div>

        <ScoreCard className="!p-0 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {pendingTeachers > 0 ? (
                <>
                  아직 투표를 마치지 않은 선생님{" "}
                  <b className="font-semibold tabular-nums text-gray-900 dark:text-white">{pendingTeachers}명</b>
                </>
              ) : (
                "모든 선생님이 두 학년 투표를 마쳤습니다."
              )}
            </p>
            <div role="radiogroup" aria-label="보기" className="inline-flex rounded-lg bg-gray-100 p-0.5 text-[13px]">
              {(
                [
                  ["all", "전체"],
                  ["pending", "미투표만"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={filter === value}
                  onClick={() => setFilter(value)}
                  className={`rounded-md px-3 py-1 font-medium cursor-pointer ${
                    filter === value ? "bg-white text-gray-900 shadow-sm dark:text-white" : "text-gray-500"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-y border-gray-100 text-xs text-gray-500">
                <th className="py-2.5 pl-4 font-medium sm:pl-6">선생님</th>
                <th className="w-[38%] py-2.5 font-medium sm:w-48">1학년</th>
                <th className="w-[38%] py-2.5 pr-4 font-medium sm:w-48 sm:pr-6">2학년</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {visibleRows.map((row) => (
                <tr key={row.userId}>
                  <td className="py-3 pl-4 text-[15px] sm:pl-6">
                    <span className={row.name ? "text-gray-900 dark:text-gray-100" : "text-gray-400"}>
                      {row.name ?? `알 수 없는 계정 (#${row.userId})`}
                    </span>
                  </td>
                  <td className="py-3">
                    <VoteCell voter={row.grade1} />
                  </td>
                  <td className="py-3 pr-4 sm:pr-6">
                    <VoteCell voter={row.grade2} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {visibleRows.length === 0 && (
            <p className="py-10 text-center text-sm text-gray-500">미투표 선생님이 없습니다.</p>
          )}
        </ScoreCard>
      </>
    );
  }

  return (
    <ScorePageLayout description="학년별로 어떤 선생님이 순위 투표를 저장했는지 확인합니다. 어느 팀을 골랐는지는 공개되지 않습니다.">
      {renderBody()}
      {canView && (
        <p className="text-xs leading-relaxed text-gray-500">
          투표 여부와 마지막 저장 시각만 표시합니다. 세 칸을 모두 비워 저장한 선생님은 미투표로 표시됩니다.
        </p>
      )}
    </ScorePageLayout>
  );
}

function GradeProgress({ grade, data }: { grade: 1 | 2; data?: ScoreVoterListResponse }) {
  const voted = data?.votedCount ?? 0;
  const total = data?.totalCount ?? 0;
  const percent = total === 0 ? 0 : Math.round((voted / total) * 100);
  return (
    <ScoreCard className="flex flex-col gap-3 !p-5">
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-semibold text-gray-900 dark:text-white">{grade}학년</span>
        <span className="text-sm tabular-nums text-gray-500">{percent}%</span>
      </div>
      <p className="flex items-baseline gap-1.5 tabular-nums">
        <span className="text-[32px] font-bold leading-none text-gray-900 dark:text-white">{voted}</span>
        <span className="text-base text-gray-400">/ {total}명</span>
        <span className="ml-auto text-sm text-gray-500">{total - voted > 0 ? `${total - voted}명 남음` : "완료"}</span>
      </p>
      <div
        className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100"
        role="progressbar"
        aria-valuenow={voted}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-label={`${grade}학년 투표 진행률 ${percent}%`}
      >
        <div className="h-full rounded-full bg-[#edc926] transition-[width]" style={{ width: `${percent}%` }} />
      </div>
    </ScoreCard>
  );
}

function VoteCell({ voter }: { voter?: ScoreVoterResponse }) {
  if (!voter) return <span className="text-sm text-gray-300">대상 아님</span>;
  if (!voter.voted) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-[#fdf9e7] px-2 py-0.5 text-[13px] font-semibold text-[#5c4a00]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#edc926]" aria-hidden />
        미투표
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] tabular-nums text-gray-500">
      <span aria-hidden className="text-gray-900 dark:text-white">✓</span>
      {voter.votedAt ? formatVotedAt(voter.votedAt) : "투표함"}
    </span>
  );
}
