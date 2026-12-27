import { apiClient } from "@repo/lib";

import type {
  GetDgCallbackParams,
  GetDgCallbackResponse,
  GetMyInfoResponse,
  PostTeacherCodeSignInRequest,
  PostTeacherCodeSignInResponse,
} from "../model/types";

export const getMyInfo = () => apiClient.get<GetMyInfoResponse>("/api/users/me");

// DataGSM 로그인 콜백 — 서버가 선생님(TEACHER) 계정은 ADMIN, 학생 계정은 USER로 매핑한다.
export const getDgCallback = (params: GetDgCallbackParams) =>
  apiClient.get<GetDgCallbackResponse>("/api/auth/dg/callback", { params });

// 선생님 인증번호 로그인 — 응답 Set-Cookie 로 refresh token 이 내려오므로 apiClient(withCredentials) 로 호출한다.
export const postTeacherCodeSignIn = (body: PostTeacherCodeSignInRequest) =>
  apiClient.post<PostTeacherCodeSignInResponse>("/api/auth/teacher/code", body);
