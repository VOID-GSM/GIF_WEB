import type { AccountType } from "@/entities/auth";

// GET /api/users/me 응답. 코인 잔액과 GitHub 연동 정보를 함께 내려준다.
export interface CurrentUserResponse {
  id: number;
  email: string;
  name: string;
  studentNumber: string;
  grade: string | null;
  role: string;
  accountType: AccountType | null;
  clientRole: string | null;
  clientTeam: string | null;
  projectId: number | null;
  githubUsername: string | null;
  githubAvatarUrl: string | null;
  coinBalance: number;
  /** 재학생 약관 동의 여부 (선생님·외부 사용자는 항상 true). 서버 배포 전 응답에는 없을 수 있다 */
  termsAgreed?: boolean;
  /** 학생회 여부 (학생이 아니면 항상 false). 서버 배포 전 응답에는 없을 수 있다 */
  studentCouncil?: boolean;
}

// POST /api/users/me/github/sync 응답. 내 정보 필드가 그대로 펼쳐지고 이번 동기화로 얻은 코인이 더해진다.
export interface GithubSyncResponse extends CurrentUserResponse {
  earnedCoin: number;
}

export interface GithubConnectRequest {
  code: string;
}

export interface UserProfileTeam {
  projectId: number;
  projectName: string;
  teamName: string;
  /** LEADER / MEMBER */
  role: string;
  part: string | null;
}

export interface UserProfileLink {
  id: number;
  title: string | null;
  url: string;
}

// GET /api/users/{userId}/profile — 다른 사용자의 공개 프로필.
// 마이페이지 응답에서 email·customProfileImage 가 빠지고 accountType 이 더해진 형태.
// 외부 사용자는 studentNumber·grade·classNo 가 null, teams 가 빈 배열이다.
// 선생님 계정·없는 사용자는 404.
export interface UserProfileResponse {
  id: number;
  name: string;
  /** 업로드한 이미지 > GitHub 아바타 > null */
  profileImageUrl: string | null;
  accountType: Exclude<AccountType, "TEACHER">;
  studentNumber: string | null;
  grade: number | null;
  classNo: number | null;
  major: string | null;
  techStacks: string[];
  /** 팀장인 팀이 먼저 온다 */
  teams: UserProfileTeam[];
  links: UserProfileLink[];
}

// 공개 프로필은 학생·외부 사용자만 조회된다 (선생님·알 수 없는 사용자는 404).
export const canViewProfile = (accountType: AccountType | null | undefined) =>
  accountType === "STUDENT" || accountType === "EXTERNAL";
