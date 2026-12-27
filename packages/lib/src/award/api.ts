import { apiClient } from "../axios";
import type {
  AwardCandidate,
  AwardGrade,
  AwardVoteStatus,
  SaveAwardVoteRequest,
} from "./types";

export const getAwardCandidates = (grade: AwardGrade) =>
  apiClient.get<AwardCandidate[]>("/api/award/candidates", {
    params: { grade },
  });

export const getMyAwardVote = () =>
  apiClient.get<AwardVoteStatus>("/api/award/vote");

export const putAwardVote = (body: SaveAwardVoteRequest) =>
  apiClient.put<AwardVoteStatus>("/api/award/vote", body);

// 후보 목록은 저장된 AI 요약만 주고 새로 만들지 않는다. 없는 팀은 요약 API로 만들어 받고,
// AI 서버 오류 등으로 실패하면 팀이 직접 쓴 프로젝트 소개를 대신 쓴다. 둘 다 비어 있으면 null
export const getAwardCandidateIntro = async (
  projectId: number,
): Promise<string | null> => {
  const summary = await apiClient
    .get<string>(`/api/project/${projectId}/summary`)
    .then((res) => res.data?.trim())
    .catch(() => null);
  if (summary) return summary;

  const { data } = await apiClient.get<{ description: string | null }>(
    `/api/project/${projectId}`,
  );
  return data.description?.trim() || null;
};
