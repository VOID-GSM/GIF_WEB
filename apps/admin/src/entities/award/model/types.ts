import type { AwardGrade, AwardType } from "@repo/lib";

// GET·PATCH /api/award/settings 응답 (MASTER 전용)
export interface AwardSetting {
  studentEnabled: boolean;
  teacherEnabled: boolean;
  externalEnabled: boolean;
  worstEnabled: boolean;
  // 서버 시각(KST) yyyy-MM-ddTHH:mm:ss. 설정한 적 없으면 null
  startAt: string | null;
  endAt: string | null;
  popularPublished: boolean;
  worstPublished: boolean;
  showVoteCount: boolean;
  isOpen: boolean;
  updatedAt: string | null;
}

// 보낸 필드만 바뀐다. startAt·endAt은 한 번 넣으면 null로 지울 수 없다.
export type PatchAwardSettingRequest = Partial<
  Omit<AwardSetting, "isOpen" | "updatedAt">
>;

export type AwardSettingToggleKey = keyof Pick<
  AwardSetting,
  | "studentEnabled"
  | "teacherEnabled"
  | "externalEnabled"
  | "worstEnabled"
  | "popularPublished"
  | "worstPublished"
  | "showVoteCount"
>;

// GET /api/award/result?type=&grade= 의 팀별 항목
export interface AwardResultEntry {
  rank: number;
  projectId: number;
  name: string;
  teamName: string;
  voteCount: number;
  voteRate: number;
  isWinner: boolean;
  isTied: boolean;
  // 심사 1·2·3등이라 인기상 대상에서 빠졌으면 true (GIF_SERVER #501). 워스트상은 항상 false.
  // 지금 심사 순위 기준이라, 이미 확정한 수상팀이면 isWinner와 함께 true일 수 있다.
  // 서버 배포 전 응답에는 없을 수 있어 optional로 둔다.
  isExcludedByJudging?: boolean;
  // 인기상 동점 판정에 쓴 선생님 심사 결과. 워스트상은 null
  judgingTotalScore: number | null;
  judgingFirstCount: number | null;
  judgingSecondCount: number | null;
}

export interface AwardResult {
  type: AwardType;
  grade: AwardGrade;
  totalVotes: number;
  winnerProjectIds: number[];
  // 최다 득표 동점을 선생님 심사 결과로 가렸으면 true (워스트상은 항상 false)
  decidedByJudging: boolean;
  entries: AwardResultEntry[];
}
