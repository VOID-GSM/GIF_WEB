export interface DetailScoreResponse {
  id: number;
  evaluatorId: string;
  technicalCompleteness: number;
  socialValueMajor: number;
  aiUtilizationMajor: number;
  presentationMajor: number;
  reportWriting: number;
  reportContent: number;
  aiUsagePlan: number;
  creativity: number;
  userExperience: number;
  socialValueCommunity: number;
  aiUtilizationCommunity: number;
  presentationCommunity: number;
  subTotalScore: number;
  rank: number;
}

export interface CreateMajorScoreRequest {
  projectId: number;
  technicalCompleteness: number;
  socialValueMajor: number;
  aiUtilityMajorScore: number;
  presentationMajor: number;
}

export interface CreateReportScoreRequest {
  projectId: number;
  reportWriting: number;
  reportContent: number;
  aiUsagePlan: number;
  creativity: number;
}

export interface CreateSocialScoreRequest {
  projectId: number;
  userExperience: number;
  socialValueCommunity: number;
  aiUtilizationCommunity: number;
  presentationCommunity: number;
}

export type PatchMajorScoreRequest = Omit<CreateMajorScoreRequest, "projectId">;

export type PatchReportScoreRequest = Omit<CreateReportScoreRequest, "projectId">;

export type PatchSocialScoreRequest = Omit<CreateSocialScoreRequest, "projectId">;

export interface GetScoreSummaryResponse {
  projectId: number;
  teamName: string;
  averageScore: number;
  scoreCount: number;
}

export interface GetScoreNoticeResponse {
  isPublished: boolean;
  publishedAt: string;
  scores: GetScoreSummaryResponse[];
}

export interface GetProjectFieldAverageResponse {
  projectId: number;
  majorAverage: number;
  reportAverage: number;
  communityAverage: number;
  grandTotalAverage: number;
}

export type ScorePeriodCategory = "MAJOR" | "REPORT" | "SOCIAL" | "VOTE";

export interface PostScorePeriodRequest {
  category: ScorePeriodCategory;
  startDate: string; // ISO 8601
}

/** GET /api/score/period 한 영역의 평가(투표) 기간. 날짜는 서버 시각(LocalDateTime) 문자열 */
export interface ScorePeriodResponse {
  category: ScorePeriodCategory;
  startDate: string;
  endDate: string;
  /** 지금 기간 안인지 (서버 시각 기준) */
  isOpen: boolean;
  /** 설정된 적이 없어 기본 기간(12/28 00:00 ~ 12/29 23:59:59)인지 */
  isDefault: boolean;
}

// ── 선생님 학년별 1·2·3등 순위 투표 ─────────────────────────────────

export type VoteGrade = 1 | 2;

/** 1등 5점 · 2등 3점 · 3등 1점 */
export const VOTE_RANK_POINTS = { first: 5, second: 3, third: 1 } as const;

export type VoteSlot = keyof typeof VOTE_RANK_POINTS;

export const VOTE_SLOTS: readonly VoteSlot[] = ["first", "second", "third"];

/** 칸별 프로젝트 ID. 고르지 않은 칸은 null */
export type VotePicks = Record<VoteSlot, number | null>;

export interface ScoreVoteResponse extends VotePicks {
  grade: VoteGrade;
}

/** PUT /api/score/vote — 학년 단위 통째 저장. 셋 다 null이면 그 학년 투표 철회 */
export type PutScoreVoteRequest = ScoreVoteResponse;

export interface ScoreVoteResultResponse {
  /** 총점 → 1등 표 → 2등 표가 모두 같으면 같은 rank (다음 순위는 건너뜀: 1, 1, 3) */
  rank: number;
  projectId: number;
  teamName: string;
  totalScore: number;
  firstCount: number;
  secondCount: number;
  thirdCount: number;
  /** 같은 순위의 다른 팀이 있으면 true — 전문교육부 협의 필요 */
  isTied: boolean;
}

/** GET /api/score/vote/voters 한 선생님의 투표 여부. 누가 어느 팀을 골랐는지는 서버가 내려주지 않는다. */
export interface ScoreVoterResponse {
  userId: number;
  /** 표는 남아 있지만 사용자 정보를 찾을 수 없는 계정이면 null */
  name: string | null;
  /** 그 학년에 저장된 표가 하나라도 있으면 true */
  voted: boolean;
  /** 그 학년 투표를 마지막으로 저장한 시각(LocalDateTime). voted가 false이면 null */
  votedAt: string | null;
}

/** 정렬: 투표한 선생님 먼저 → 이름 → ID */
export interface ScoreVoterListResponse {
  grade: VoteGrade;
  votedCount: number;
  /** 역할을 잃은 계정도 표가 남아 있으면 포함되므로 현재 선생님 수보다 클 수 있다 */
  totalCount: number;
  teachers: ScoreVoterResponse[];
}

// ── 평가 기준(영역·항목) ─────────────────────────────────────────
// 기존 ScoreArea("major" | "report" | "social")와 이름이 겹치지 않도록 Criteria 접두어를 쓴다.

export interface ScoreCriteriaItem {
  id: number;
  areaId: number;
  name: string;
  criteria: string | null;
  maxScore: number;
  /** 선택지 점수 (높은 점수 순) */
  options: number[];
  displayOrder: number;
}

export interface ScoreCriteriaArea {
  id: number;
  name: string;
  displayOrder: number;
  totalMaxScore: number;
  items: ScoreCriteriaItem[];
}

export interface CreateScoreCriteriaAreaRequest {
  name: string;
  displayOrder?: number;
}

export type PatchScoreCriteriaAreaRequest = Partial<CreateScoreCriteriaAreaRequest>;

export interface CreateScoreCriteriaItemRequest {
  name: string;
  criteria?: string;
  options: number[];
  displayOrder?: number;
}

export type PatchScoreCriteriaItemRequest = Partial<CreateScoreCriteriaItemRequest>;

// ── 항목 기반 채점 ───────────────────────────────────────────────

export interface ProjectItemScore {
  id: number;
  name: string;
  criteria: string | null;
  maxScore: number;
  options: number[];
  /** 내가 준 점수. 미채점이면 null */
  score: number | null;
}

export interface ProjectAreaScore {
  id: number;
  name: string;
  totalScore: number;
  totalMaxScore: number;
  items: ProjectItemScore[];
}

export interface ProjectItemScoreResponse {
  projectId: number;
  totalScore: number;
  totalMaxScore: number;
  areas: ProjectAreaScore[];
}

export interface SaveItemScoresRequest {
  scores: { itemId: number; score: number }[];
}
