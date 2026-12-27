// 계정 유형 — 교내 OAuth 는 STUDENT/TEACHER, Google 로그인은 EXTERNAL(외부 사용자)
export const ACCOUNT_TYPES = ["STUDENT", "TEACHER", "EXTERNAL"] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];

export const isAccountType = (value: unknown): value is AccountType =>
  (ACCOUNT_TYPES as readonly unknown[]).includes(value);

// 같은 /callback 으로 돌아오는 OAuth 제공자
export type OAuthProvider = "dg" | "google";

export interface PostSignInRequest {
  authCode: string;
  redirectUri: string;
  codeVerifier: string;
}

export interface SignInResponse {
  accessToken: string;
  userId: number;
  email: string;
  name: string;
  studentNumber: string;
  role: string;
  accountType: AccountType | null;
  adminRole: string | null;
  adminTeam: string | null;
  clientRole: string | null;
  clientTeam: string | null;
  /** 학생회 여부 (학생이 아니면 항상 false) */
  studentCouncil?: boolean;
  // 외부 사용자가 이름·휴대전화번호를 입력했는지 (학생·선생님은 항상 true)
  // 프로필 API 배포 전 서버는 이 필드를 보내지 않으므로, false 일 때만 미입력으로 본다.
  profileCompleted?: boolean;
  // 재학생이 약관에 동의했는지 (선생님·외부 사용자는 항상 true)
  // 약관 동의 API 배포 전 서버는 이 필드를 보내지 않으므로, false 일 때만 미동의로 본다.
  termsAgreed?: boolean;
  // 로그인 시작 시 넘긴 복귀 경로 (서버에서 검증, 없으면 null)
  returnTo: string | null;
}

export type PostSignInResponse = SignInResponse;

export interface GetDgCallbackParams {
  code: string;
  state: string;
}

export type GetDgCallbackResponse = SignInResponse;

export type GetGoogleCallbackParams = GetDgCallbackParams;
export type GetGoogleCallbackResponse = SignInResponse;

export interface GetOAuthCallbackParams extends GetDgCallbackParams {
  provider: OAuthProvider;
}

// GET /api/users/me — 로그인 응답(userId)과 달리 사용자 ID 필드 이름이 id 다.
export interface GetMyInfoResponse {
  id: number;
  email: string;
  name: string;
  studentNumber: string;
  role: string;
  accountType: AccountType | null;
  adminRole: string | null;
  adminTeam: string | null;
  clientRole: string | null;
  clientTeam: string | null;
  projectId: number;
  /** 학생회 여부 (학생이 아니면 항상 false) */
  studentCouncil?: boolean;
}

export type GetMeResponse = Omit<
  SignInResponse,
  "accessToken" | "returnTo" | "userId"
> & {
  id: number;
  coinBalance: number;
};
