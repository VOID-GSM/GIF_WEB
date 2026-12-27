import { VOTE_SLOTS, type VotePicks, type VoteSlot } from "@/entities/score";
import { SLOT_META } from "./constants";

interface Props {
  picks: VotePicks;
  /** projectId → 팀명. 저장 후 학년에서 빠진 팀은 없을 수 있다. */
  teamNameById: Map<number, string>;
  readOnly: boolean;
  onClear: (slot: VoteSlot) => void;
}

// 내 투표 용지 — 큰 숫자 옆에 고른 팀을 적는다. 비어 있는 칸은 숫자가 흐리게 남는다.
export default function VoteSlotBoard({ picks, teamNameById, readOnly, onClear }: Props) {
  return (
    <ol className="flex flex-col divide-y divide-gray-100">
      {VOTE_SLOTS.map((slot) => {
        const meta = SLOT_META[slot];
        const projectId = picks[slot];
        const teamName = projectId === null ? null : (teamNameById.get(projectId) ?? `목록에 없는 팀 (#${projectId})`);
        return (
          <li key={slot} className="flex items-center gap-3.5 py-3">
            <span
              aria-hidden
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border text-base font-bold tabular-nums ${
                teamName ? meta.solid : "border-gray-200 bg-gray-100 text-gray-400"
              }`}
            >
              {meta.short}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span
                className={`truncate text-[15px] ${
                  teamName ? "font-semibold text-gray-900 dark:text-white" : "text-gray-400"
                }`}
              >
                {teamName ?? "비어 있음"}
              </span>
              <span className="text-xs text-gray-500">
                {meta.label} {meta.points}점
              </span>
            </div>
            {teamName && !readOnly && (
              <button
                type="button"
                onClick={() => onClear(slot)}
                aria-label={`${meta.label} 선택 해제`}
                className="shrink-0 rounded-md px-2 py-1 text-xs text-gray-500 hover:bg-gray-100 hover:text-gray-900 cursor-pointer"
              >
                해제
              </button>
            )}
          </li>
        );
      })}
    </ol>
  );
}
