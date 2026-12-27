import { sanitizeReturnPath } from "@repo/lib";

import {
  EXTERNAL_SIGNUP_PATH,
  SEARCH_PARAM_KEYS,
  STUDENT_TERMS_PATH,
} from "../constants";

// 복귀 경로 검증·로그인 경로 생성은 admin/ui 와 같은 규칙을 쓰도록 @repo/lib 에 둔다.
export { buildSigninPath, sanitizeReturnPath } from "@repo/lib";

const withReturnTo = (basePath: string, returnTo?: string | null) => {
  const safePath = sanitizeReturnPath(returnTo);
  if (!safePath) return basePath;

  const params = new URLSearchParams({ [SEARCH_PARAM_KEYS.REDIRECT]: safePath });
  return `${basePath}?${params}`;
};

// 외부 사용자 첫 가입 페이지 경로 — 가입을 마치면 returnTo 로 돌아온다.
export const buildExternalSignupPath = (returnTo?: string | null) =>
  withReturnTo(EXTERNAL_SIGNUP_PATH, returnTo);

// 재학생 첫 로그인 약관 동의 페이지 경로 — 동의하면 returnTo 로 돌아온다.
export const buildStudentTermsPath = (returnTo?: string | null) =>
  withReturnTo(STUDENT_TERMS_PATH, returnTo);
