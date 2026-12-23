import type { AwardWinner } from "../award/types";

export interface GetRankParams {
  grade: 1 | 2;
}

// GET /api/score/rank — 선생님 순위 투표(1등 5점·2등 3점·3등 1점) 기준.
// rank는 총점 → 1등 표 → 2등 표 순으로 비교하고, 셋이 같으면 같은 rank(다음 순위는 건너뜀: 1, 1, 3)다.
export interface ScoreRankResponse {
  projectId?: number;
  rank: number;
  name?: string;
  teamName: string;
  /** 득표 총점 */
  totalScore: number;
  logo?: string | null;
  projectLogo?: string | null;
  teamLogo?: string | null;
  thumbnailUrl?: string | null;
}

export interface RankItem {
  rank: number;
  name: string;
  teamName: string;
  logo?: string | null;
  /** 같은 rank의 다른 팀이 있는 공동 순위 */
  isTied: boolean;
}

export interface RankProjectResponse {
  id: number;
  name: string;
  teamName: string;
  logo?: string | null;
}

export interface ScoreNoticeItem {
  projectId: number;
  teamName: string;
  averageScore: number;
  scoreCount: number;
}

export interface ScoreNoticeResponse {
  isPublished: boolean;
  publishedAt: string | null;
  scores: ScoreNoticeItem[];
  // 인기상·워스트상 수상팀. MASTER가 공개하기 전에는 null, 공개했지만 표가 없으면 빈 배열
  popular?: AwardWinner[] | null;
  worst?: AwardWinner[] | null;
}
