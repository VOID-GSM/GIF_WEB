// 투표(후보·내 투표·저장)는 client와 같아 @repo/lib 의 API·훅을 다시 내보낸다.
export {
  AWARD_TYPES,
  awardQueryKeys,
  getApiErrorCode,
  getVotedProjectId,
  useGetAwardCandidates,
  useGetMyAwardVote,
  useSaveAwardVote,
} from "@repo/lib";
export type {
  AwardCandidate,
  AwardGrade,
  AwardType,
  AwardVoteStatus,
  SaveAwardVoteRequest,
} from "@repo/lib";

// 투표 설정(MASTER)·결과(관리자)는 admin 전용이다.
export * from "./model/types";
export * from "./api";
export * from "./hooks/useAwardSettings";
export * from "./hooks/useGetAwardResult";
