// 투표 저장(PUT /api/award/vote) 실패 시 서버가 내려주는 code (GIF_SERVER AwardErrorCode)
export const AWARD_VOTE_ERROR_CODES = [
  "VOTER_NOT_ALLOWED",
  "VOTER_TYPE_DISABLED",
  "OUT_OF_VOTING_PERIOD",
  "AWARD_TYPE_DISABLED",
  "PROJECT_NOT_FOUND",
  "PROJECT_NOT_IN_GRADE",
  "OWN_TEAM_VOTE",
  // 다른 상으로 이미 투표한 팀 (GIF_SERVER #463)
  "SAME_TEAM_VOTE",
  "VOTE_CONFLICT",
] as const;
export type AwardVoteErrorCode = (typeof AWARD_VOTE_ERROR_CODES)[number];

// 외부 사용자 프로필 미입력 — 앱의 인터셉터가 가입 화면으로 보내므로 따로 안내하지 않는다.
export const PROFILE_REQUIRED_ERROR_CODE = "PROFILE_REQUIRED";

// 설정이나 내 투표가 화면과 달라져 투표할 수 없게 된 경우 — 내 투표 현황을 다시 불러와 화면을 맞춘다.
export const AWARD_SETTING_CHANGED_CODES: readonly AwardVoteErrorCode[] = [
  "VOTER_TYPE_DISABLED",
  "OUT_OF_VOTING_PERIOD",
  "AWARD_TYPE_DISABLED",
  "SAME_TEAM_VOTE",
];

export function getApiErrorCode(error: unknown): string | undefined {
  const code = (error as { response?: { data?: { code?: unknown } } })?.response
    ?.data?.code;
  return typeof code === "string" ? code : undefined;
}

export function getAwardVoteErrorCode(
  error: unknown,
): AwardVoteErrorCode | undefined {
  const code = getApiErrorCode(error);
  return AWARD_VOTE_ERROR_CODES.find((known) => known === code);
}
