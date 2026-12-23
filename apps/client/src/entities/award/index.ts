// 인기상·워스트상 투표 API·훅은 admin(선생님 투표)과 같아 @repo/lib 에 두고 여기서 다시 내보낸다.
export {
  AWARD_TYPES,
  awardQueryKeys,
  getAwardCandidates,
  getMyAwardVote,
  putAwardVote,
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
