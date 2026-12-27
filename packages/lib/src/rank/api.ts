import { apiClient } from "../axios";
import type {
  RankProjectDetailResponse,
  ScoreNoticeResponse,
  ScoreRankResponse,
} from "./types";

export const getRank = (grade: 1 | 2) =>
  apiClient.get<ScoreRankResponse[]>("/api/score/rank", {
    params: { grade },
  });

export const getScoreNotice = () =>
  apiClient.get<ScoreNoticeResponse>("/api/score/notice");

// lang=ja 면 서버가 소개(description)를 AI 일본어 번역문으로 준다.
export const getRankProjectDetail = (projectId: number, lang: string) =>
  apiClient.get<RankProjectDetailResponse>(`/api/project/${projectId}`, {
    params: { lang },
  });
