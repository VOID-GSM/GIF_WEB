import { VOTE_SLOTS, type VotePicks, type VoteSlot } from "@/entities/score";
import { SLOT_META } from "./constants";

interface Props {
  picks: VotePicks;
  /** projectId → 팀명. 저장 후 학년에서 빠진 팀은 없을 수 있다. */
  teamNameById: Map<number, string>;
  readOnly: boolean;
  onClear: (slot: VoteSlot) => void;
}

export default function VoteSlotBoard({ picks, teamNameById, readOnly, onClear }: Props) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {VOTE_SLOTS.map((slot) => {
        const meta = SLOT_META[slot];
        const projectId = picks[slot];
        const teamName = projectId === null ? null : (teamNameById.get(projectId) ?? `목록에 없는 팀 (#${projectId})`);
        return (
          <div key={slot} className={`flex min-h-[76px] flex-col gap-1 rounded-xl border px-4 py-3 ${meta.tone}`}>
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>
                {meta.label} <span className="font-medium opacity-70">· {meta.points}점</span>
              </span>
              {teamName && !readOnly && (
                <button
                  type="button"
                  onClick={() => onClear(slot)}
                  aria-label={`${meta.label} 선택 해제`}
                  className="rounded px-1 text-sm leading-none opacity-60 hover:opacity-100 cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>
            <span className={`truncate text-base font-bold ${teamName ? "text-gray-900" : "text-gray-400 font-medium"}`}>
              {teamName ?? "미선정"}
            </span>
          </div>
        );
      })}
    </div>
  );
}
