import Link from "next/link";
import { ProjectLogo } from "@repo/ui";
import { VOTE_SLOTS, type VotePicks, type VoteSlot } from "@/entities/score";
import type { FilteredProject } from "@/entities/project";
import { SLOT_META } from "./constants";
import TeamSummaryLine from "./TeamSummaryLine";

interface Props {
  teams: FilteredProject[];
  picks: VotePicks;
  readOnly: boolean;
  onAssign: (slot: VoteSlot, projectId: number) => void;
}

export default function VoteTeamList({ teams, picks, readOnly, onAssign }: Props) {
  if (teams.length === 0) {
    return <p className="py-16 text-center text-sm text-gray-500">검색과 일치하는 팀이 없습니다.</p>;
  }

  return (
    <ul className="flex flex-col divide-y divide-gray-100">
      {teams.map((team) => {
        const pickedSlot = VOTE_SLOTS.find((slot) => picks[slot] === team.id);
        return (
          <li
            key={team.id}
            // 고른 팀은 왼쪽에 노란 막대 하나로만 표시한다.
            className={`flex items-center gap-4 px-4 py-3.5 sm:px-6 ${
              pickedSlot ? "shadow-[inset_3px_0_0_var(--color-yellow-600)]" : ""
            }`}
          >
            {/* 저장 안 한 변경이 있으면 useUnsavedChangesGuard가 이동 전에 확인창을 띄운다. */}
            <Link href={`/projects/${team.id}`} className="group flex min-w-0 flex-1 items-center gap-3.5">
              <ProjectLogo
                src={team.logo}
                alt=""
                className="h-10 w-10 shrink-0 rounded-[10px] border border-gray-100 bg-white object-cover"
                fallbackClassName="h-10 w-10 shrink-0 rounded-[10px] border border-gray-100 bg-white object-contain p-1.5"
              />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex min-w-0 items-baseline gap-2">
                  <span className="truncate text-[15px] font-semibold text-gray-900 underline-offset-4 group-hover:underline dark:text-gray-100">
                    {team.teamName}
                  </span>
                  <span className="hidden truncate text-xs text-gray-500 sm:inline">{team.name}</span>
                </span>
                <TeamSummaryLine projectId={team.id} />
              </span>
            </Link>
            <div
              className="inline-flex shrink-0 overflow-hidden rounded-lg border border-gray-200"
              role="group"
              aria-label={`${team.teamName} 순위 지정`}
            >
              {VOTE_SLOTS.map((slot) => {
                const active = pickedSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={readOnly}
                    aria-pressed={active}
                    aria-label={`${team.teamName} ${SLOT_META[slot].label}`}
                    title={SLOT_META[slot].label}
                    onClick={() => onAssign(slot, team.id)}
                    className={`h-9 w-10 border-l border-gray-200 text-sm font-semibold tabular-nums transition-colors first:border-l-0 disabled:cursor-not-allowed focus-visible:relative focus-visible:outline-2 focus-visible:outline-yellow-600 ${
                      active
                        ? SLOT_META[slot].solid
                        : "bg-white text-gray-500 enabled:hover:bg-gray-100 enabled:hover:text-gray-900 enabled:cursor-pointer disabled:opacity-40"
                    }`}
                  >
                    {SLOT_META[slot].short}
                  </button>
                );
              })}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
