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
