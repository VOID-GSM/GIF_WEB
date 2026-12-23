import { VOTE_RANK_POINTS, type VoteSlot } from "@/entities/score";

// 순위 선정·득표 집계 탭이 같은 학년을 기억하도록 키를 공유한다.
export const SCORE_GRADE_STORAGE_KEY = "score_assign_grade";

// 담당 선생님이 준 심사 관점 안내 이미지(정적 에셋). apps/admin/public 아래에 둔다.
export const VOTE_GUIDE_IMAGE_SRC = "/score-vote-guide.png";

export const SLOT_META: Record<VoteSlot, { label: string; points: number; tone: string }> = {
  first: {
    label: "1등",
    points: VOTE_RANK_POINTS.first,
    tone: "border-yellow-600 bg-yellow-50 text-yellow-800",
  },
  second: {
    label: "2등",
    points: VOTE_RANK_POINTS.second,
    tone: "border-gray-400 bg-gray-100 text-gray-700 dark:text-gray-200",
  },
  third: {
    label: "3등",
    points: VOTE_RANK_POINTS.third,
    tone: "border-orange-400 bg-orange-50 text-orange-700",
  },
};
