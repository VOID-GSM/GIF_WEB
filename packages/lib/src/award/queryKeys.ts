import type { AwardGrade } from "./types";

// client·admin이 같은 키를 쓰도록 공통으로 둔다.
export const awardQueryKeys = {
  all: ["award"] as const,
  myVote: ["award", "vote"] as const,
  candidates: (grade: AwardGrade) => ["award", "candidates", grade] as const,
  candidateIntro: (projectId: number) =>
    ["award", "candidateIntro", projectId] as const,
  settings: ["award", "settings"] as const,
  result: (type: string, grade: AwardGrade) =>
    ["award", "result", type, grade] as const,
};
