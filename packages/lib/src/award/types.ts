// 인기상·워스트상 투표 (GIF_SERVER #352)
// client·admin 투표 화면과 packages/ui 공통 투표 UI가 같은 모양을 쓰도록 타입만 여기에 둔다.

export const AWARD_TYPES = ["POPULAR", "WORST"] as const;
export type AwardType = (typeof AWARD_TYPES)[number];

export type AwardGrade = 1 | 2;

export type AwardAccountType = "STUDENT" | "ADMIN" | "EXTERNAL";

// GET /api/award/candidates?grade=
export interface AwardCandidate {
  projectId: number;
  name: string;
  teamName: string;
  logo: string | null;
  // 저장된 한국어 AI 한 줄 요약. 아직 없으면 null
  summary: string | null;
  grade: AwardGrade;
  // 호출자가 이 팀 팀원이면 true (선생님·외부 사용자는 항상 false)
  isMyTeam: boolean;
}

// 상 종류 → 학년 → 고른 프로젝트 ID. 안 고른 학년 키는 없다. JSON 키라 학년은 문자열로 온다.
export type AwardVoteSelections = Record<
  AwardType,
  Partial<Record<string, number>>
>;

// GET /api/award/vote, PUT /api/award/vote 응답
export interface AwardVoteStatus {
  votes: AwardVoteSelections;
  // 지금 투표할 수 있는 상 (인기상은 항상, 워스트상은 MASTER가 켰을 때만)
  enabledTypes: AwardType[];
  // 서버 시각(KST) yyyy-MM-ddTHH:mm:ss. 설정이 없으면 null
  startAt: string | null;
  endAt: string | null;
  isOpen: boolean;
  accountType: AwardAccountType;
  // 내 계정 유형의 투표가 허용됐는지. VOID 계정·adminRole 없는 관리자는 항상 false
  voterEnabled: boolean;
}

// PUT /api/award/vote 요청
export interface SaveAwardVoteRequest {
  type: AwardType;
  // 고른 팀의 학년 (투표자 학년이 아님)
  grade: AwardGrade;
  projectId: number;
}

// GET /api/score/notice 의 popular·worst 항목
export interface AwardWinner {
  grade: AwardGrade;
  projectId: number;
  name: string;
  teamName: string;
  logo: string | null;
  // 득표수 공개가 꺼져 있으면 null
  voteCount: number | null;
  voteRate: number | null;
  isTied: boolean;
}

export const getVotedProjectId = (
  votes: AwardVoteSelections | undefined,
  type: AwardType,
  grade: AwardGrade,
): number | undefined => votes?.[type]?.[String(grade)] ?? undefined;

// 한 팀에 인기상·워스트상을 함께 투표할 수 없다. 이 팀을 이미 고른 다른 상을 찾는다.
// 꺼진 상의 표는 바꿀 수 없으므로 막는 기준에서 뺀다.
export const getOtherVotedType = (
  { votes, enabledTypes }: Pick<AwardVoteStatus, "votes" | "enabledTypes">,
  type: AwardType,
  grade: AwardGrade,
  projectId: number,
): AwardType | undefined =>
  enabledTypes.find(
    (other) =>
      other !== type && getVotedProjectId(votes, other, grade) === projectId,
  );
