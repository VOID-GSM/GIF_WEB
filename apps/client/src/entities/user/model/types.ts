import type { AccountType } from "@/entities/auth";
import type { MypageTeam, UserLink } from "@/entities/mypage";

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

// GET /api/users/{userId}/profile — 다른 사용자의 공개 프로필.
// 마이페이지 응답에서 email·customProfileImage 를 빼고 accountType 을 더한 형태다.
// 외부 사용자는 studentNumber·grade·classNo 가 null, teams 가 빈 배열이다.
export interface UserProfileResponse {
  id: number;
  name: string;
  /** 업로드한 이미지 > GitHub 아바타 > null */
  profileImageUrl: string | null;
  accountType: AccountType;
  studentNumber: string | null;
  grade: number | null;
  classNo: number | null;
  major: string | null;
  techStacks: string[];
  /** 팀장인 팀이 먼저 온다 */
  teams: MypageTeam[];
  links: UserLink[];
}
