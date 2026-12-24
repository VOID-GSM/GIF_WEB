export interface SignInResponse {
  accessToken: string;
  userId: number;
  email: string;
  name: string;
  studentNumber: string;
  grade: string;
  role: string;
  adminRole: string | null;
  adminTeam: string | null;
  clientRole: string | null;
}

export interface GetDgCallbackParams {
  code: string;
  state: string;
}

export interface GetMyInfoResponse {
  userId: number;
  email: string;
  name: string;
  studentNumber: string;
  role: string;
  adminRole: string | null;
  adminTeam: string | null;
  gradeHead: boolean;
  clientRole: string | null;
  clientTeam: string | null;
}

export type GetDgCallbackResponse = SignInResponse;

// 선생님 공통 인증번호 + 이름 로그인 (POST /api/auth/teacher/code)
export interface PostTeacherCodeSignInRequest {
  code: string;
  name: string;
}

export type PostTeacherCodeSignInResponse = SignInResponse;
