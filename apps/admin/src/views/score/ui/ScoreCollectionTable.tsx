"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import { ProjectLogo } from "@repo/ui";
import type { FilteredProject } from "@/entities/project";
import { VOTE_RANK_POINTS, VOTE_SLOTS, type ScoreVoteResultResponse } from "@/entities/score";
import { SLOT_META } from "./vote/constants";

const SLOT_BY_RANK = { 1: "first", 2: "second", 3: "third" } as const;

interface Props {
  isLoading: boolean;
  isError: boolean;
  rows: ScoreVoteResultResponse[];
  /** projectId → 학년 프로젝트(로고·작품명). 목록에 없으면 팀명만 보여준다. */
  projectById: Map<number, FilteredProject>;
}

const COUNT_KEY = { first: "firstCount", second: "secondCount", third: "thirdCount" } as const;

// 득표 집계 — 서버가 순위(총점 → 1순위 표 → 2순위 표) 순으로 정렬해 내려준 그대로 보여준다.
// 1~3위(표가 있는 팀)는 크게, 나머지는 촘촘한 목록으로 둔다. 행을 누르면 총점 계산이 펼쳐진다.
export default function ScoreCollectionTable({ isLoading, isError, rows, projectById }: Props) {
  const [openId, setOpenId] = useState<number | null>(null);

  if (isLoading) {
    return <p className="py-16 text-center text-sm text-gray-400">불러오는 중...</p>;
  }
  if (isError) {
    return <p className="py-16 text-center text-sm text-red-400">득표 집계를 불러오지 못했습니다. 새로고침해 주세요.</p>;
  }
  if (rows.length === 0) {
    return <p className="py-16 text-center text-sm text-gray-500">이 학년에 등록된 팀이 없습니다.</p>;
  }

  const podium = rows.filter((row) => row.rank <= 3 && row.totalScore > 0);
  const rest = rows.slice(podium.length);
  const toggle = (id: number) => setOpenId((prev) => (prev === id ? null : id));

  return (
    <div className="flex flex-col">
      {podium.length > 0 && (
        <ul className="flex flex-col divide-y divide-gray-100">
          {podium.map((row) => (
            <li key={row.projectId}>
              <button
                type="button"
                aria-expanded={openId === row.projectId}
                onClick={() => toggle(row.projectId)}
                className="grid w-full grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-4 px-4 py-4 text-left hover:bg-gray-100/40 sm:grid-cols-[52px_minmax(0,1fr)_auto] sm:px-6 cursor-pointer"
              >
                {/* 1~3위는 순위 투표와 같은 노랑 단계(진할수록 높은 순위)로 칠한다. */}
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl border text-xl font-bold tabular-nums ${
                    SLOT_META[SLOT_BY_RANK[row.rank as 1 | 2 | 3]].solid
                  }`}
                >
                  {row.rank}
                </span>
                <TeamCell row={row} project={projectById.get(row.projectId)} size="lg" />
                <span className="flex flex-col items-end gap-1">
                  <span className="text-[24px] font-bold leading-none tabular-nums text-gray-900 dark:text-white">
                    {row.totalScore}
                    <span className="ml-0.5 text-sm font-medium text-gray-500">점</span>
                  </span>
                  <span className="hidden text-xs tabular-nums text-gray-500 sm:block">
                    1순위 {row.firstCount}표, 2순위 {row.secondCount}표, 3순위 {row.thirdCount}표
                  </span>
                </span>
              </button>
              {openId === row.projectId && <ScoreBreakdown row={row} />}
            </li>
          ))}
        </ul>
      )}

      {rest.length > 0 && (
        <div className={podium.length > 0 ? "border-t border-gray-200" : ""}>
          <div className="grid grid-cols-[44px_minmax(0,1fr)_56px] items-center gap-4 px-4 pt-4 pb-2 text-xs text-gray-500 sm:grid-cols-[52px_minmax(0,1fr)_64px_repeat(3,52px)] sm:px-6">
            <span>순위</span>
            <span>팀</span>
            <span className="text-right">총점</span>
            <span className="hidden text-center sm:block">1순위</span>
            <span className="hidden text-center sm:block">2순위</span>
            <span className="hidden text-center sm:block">3순위</span>
          </div>
          <ul className="flex flex-col divide-y divide-gray-100">
            {rest.map((row) => (
              <li key={row.projectId}>
                <button
                  type="button"
                  aria-expanded={openId === row.projectId}
                  onClick={() => toggle(row.projectId)}
                  className="grid w-full grid-cols-[44px_minmax(0,1fr)_56px] items-center gap-4 px-4 py-3 text-left hover:bg-gray-100/40 sm:grid-cols-[52px_minmax(0,1fr)_64px_repeat(3,52px)] sm:px-6 cursor-pointer"
                >
                  <span className="text-center text-[15px] font-medium tabular-nums text-gray-500">{row.rank}</span>
                  <TeamCell row={row} project={projectById.get(row.projectId)} size="sm" />
                  <span className="text-right text-[15px] font-semibold tabular-nums text-gray-900 dark:text-white">
                    {row.totalScore}
                  </span>
                  <span className="hidden text-center text-sm tabular-nums text-gray-500 sm:block">{row.firstCount}</span>
                  <span className="hidden text-center text-sm tabular-nums text-gray-500 sm:block">{row.secondCount}</span>
                  <span className="hidden text-center text-sm tabular-nums text-gray-500 sm:block">{row.thirdCount}</span>
                </button>
                {openId === row.projectId && <ScoreBreakdown row={row} />}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function TeamCell({
  row,
  project,
  size,
}: {
  row: ScoreVoteResultResponse;
  project?: FilteredProject;
  size: "lg" | "sm";
}) {
  const logo = size === "lg" ? "h-11 w-11 rounded-xl" : "h-8 w-8 rounded-lg";
  return (
    <span className="flex min-w-0 items-center gap-3">
      <ProjectLogo
        src={project?.logo}
        alt=""
        className={`${logo} shrink-0 border border-gray-100 bg-white object-cover`}
        fallbackClassName={`${logo} shrink-0 border border-gray-100 bg-white object-contain p-1`}
      />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span
          className={`${
            size === "lg" ? "text-[17px] font-bold" : "text-[15px] font-medium"
          } text-gray-900 dark:text-gray-100`}
        >
          {row.teamName}
        </span>
        <span className="text-xs text-gray-500">
          {project?.name}
          {/* 표가 하나도 없는 팀끼리의 동점은 협의할 대상이 아니라 표시하지 않는다. */}
          {row.isTied && row.totalScore > 0 && (
            <span className={`text-gray-900 dark:text-white ${project?.name ? "ml-2" : ""}`}>동점, 협의 필요</span>
          )}
        </span>
      </span>
    </span>
  );
}

// 1순위 표 × 5 + 2순위 표 × 3 + 3순위 표 × 1 = 총점
function ScoreBreakdown({ row }: { row: ScoreVoteResultResponse }) {
  const voterCount = row.firstCount + row.secondCount + row.thirdCount;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-dashed border-gray-200 bg-gray-100/50 px-4 py-3 text-[13px] tabular-nums text-gray-600 sm:pl-[92px] sm:pr-6 dark:text-gray-300">
      <span>
        {VOTE_SLOTS.map((slot, i) => {
          const count = row[COUNT_KEY[slot]];
          return (
            <Fragment key={slot}>
              {i > 0 && <span className="mx-1.5 text-gray-400">+</span>}
              {SLOT_META[slot].label} {count}표×{VOTE_RANK_POINTS[slot]}
            </Fragment>
          );
        })}
        <span className="mx-1.5 text-gray-400">=</span>
        <b className="font-semibold text-gray-900 dark:text-white">{row.totalScore}점</b>
      </span>
      <span className="text-gray-500">선생님 {voterCount}명이 표를 줬습니다.</span>
      <Link
        href={`/projects/${row.projectId}`}
        className="ml-auto font-semibold text-gray-700 underline underline-offset-4 hover:text-gray-900 dark:text-gray-200"
      >
        작품 보기
      </Link>
    </div>
  );
}
