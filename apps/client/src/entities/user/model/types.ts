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

// GET /api/users/{userId}/profile — 화면에서 쓰는 필드만 정의한다.
export interface UserProfileResponse {
  id: number;
  name: string;
  // 업로드한 이미지 > GitHub 아바타 > null
  profileImageUrl: string | null;
}
