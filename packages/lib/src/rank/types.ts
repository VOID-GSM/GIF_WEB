import type { AwardWinner } from "../award/types";

export interface GetRankParams {
  grade: 1 | 2;
}

export interface ScoreRankResponse {
  projectId?: number;
  rank: number;
  name: string;
  teamName: string;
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
