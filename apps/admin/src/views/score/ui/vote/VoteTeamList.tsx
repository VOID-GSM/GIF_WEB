import Link from "next/link";
import { VOTE_SLOTS, type VotePicks, type VoteSlot } from "@/entities/score";
import type { FilteredProject } from "@/entities/project";
import { SLOT_META } from "./constants";

interface Props {
  teams: FilteredProject[];
  picks: VotePicks;
  readOnly: boolean;
  onAssign: (slot: VoteSlot, projectId: number) => void;
}

export default function VoteTeamList({ teams, picks, readOnly, onAssign }: Props) {
  if (teams.length === 0) {
    return <p className="py-10 text-center text-sm text-gray-400">표시할 팀이 없습니다.</p>;
  }

  return (
    <ul className="flex flex-col">
      {teams.map((team) => {
        const pickedSlot = VOTE_SLOTS.find((slot) => picks[slot] === team.id);
        return (
          <li
            key={team.id}
            className={`flex items-center gap-3 border-t border-gray-100 px-2 py-2.5 sm:px-4 ${pickedSlot ? "bg-yellow-50/50" : ""}`}
          >
            {/* 저장 안 한 변경이 있으면 useUnsavedChangesGuard가 이동 전에 확인창을 띄운다. */}
            <Link
              href={`/projects/${team.id}`}
              className="group flex min-w-0 flex-1 flex-col"
            >
              <span className="truncate text-sm font-semibold text-gray-900 underline-offset-2 group-hover:text-yellow-700 group-hover:underline dark:text-gray-100">
                {team.teamName}
              </span>
              <span className="truncate text-xs text-gray-600 dark:text-gray-300">{team.name}</span>
            </Link>
            <div className="flex shrink-0 gap-1.5" role="group" aria-label={`${team.teamName} 순위 지정`}>
              {VOTE_SLOTS.map((slot) => {
                const active = pickedSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={readOnly}
                    aria-pressed={active}
                    onClick={() => onAssign(slot, team.id)}
                    className={`h-8 w-11 rounded-lg border text-xs font-semibold transition-colors disabled:cursor-not-allowed ${
                      active
                        ? SLOT_META[slot].tone
                        : "border-gray-200 bg-white text-gray-400 enabled:hover:border-gray-400 enabled:hover:text-gray-700 enabled:cursor-pointer disabled:opacity-50"
                    }`}
                  >
                    {SLOT_META[slot].label}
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
