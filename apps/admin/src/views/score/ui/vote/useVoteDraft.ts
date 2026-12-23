"use client";

import { useState } from "react";
import { VOTE_SLOTS, type VoteGrade, type VotePicks, type VoteSlot } from "@/entities/score";

const EMPTY_PICKS: VotePicks = { first: null, second: null, third: null };

function isSamePicks(a: VotePicks, b: VotePicks) {
  return VOTE_SLOTS.every((slot) => a[slot] === b[slot]);
}

// 저장된 1·2·3등(서버 값) 위에 편집 중인 초안을 얹는다.
// 초안은 학년과 함께 저장해, 학년이 바뀌면 자동으로 그 학년의 서버 값으로 돌아간다.
export function useVoteDraft(grade: VoteGrade, saved: VotePicks | undefined) {
  const [draft, setDraft] = useState<{ grade: VoteGrade; picks: VotePicks } | null>(null);

  const base = saved ?? EMPTY_PICKS;
  const picks = draft?.grade === grade ? draft.picks : base;
  const isDirty = !isSamePicks(picks, base);

  function update(next: VotePicks) {
    setDraft({ grade, picks: next });
  }

  // 같은 팀은 한 칸에만 들어갈 수 있다. 다른 칸에 있던 팀을 고르면 그 칸에서 옮겨 온다.
  // 이미 그 칸에 있는 팀을 다시 고르면 선택을 해제한다.
  function assign(slot: VoteSlot, projectId: number) {
    if (picks[slot] === projectId) {
      update({ ...picks, [slot]: null });
      return;
    }
    const next = { ...picks };
    for (const s of VOTE_SLOTS) if (next[s] === projectId) next[s] = null;
    next[slot] = projectId;
    update(next);
  }

  function clear(slot: VoteSlot) {
    update({ ...picks, [slot]: null });
  }

  function reset() {
    setDraft(null);
  }

  const pickedCount = VOTE_SLOTS.filter((slot) => picks[slot] !== null).length;

  return { picks, isDirty, pickedCount, assign, clear, reset };
}
