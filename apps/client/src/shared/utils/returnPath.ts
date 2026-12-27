import { sanitizeReturnPath } from "@repo/lib";

import { EXTERNAL_SIGNUP_PATH, SEARCH_PARAM_KEYS } from "../constants";

// 복귀 경로 검증·로그인 경로 생성은 admin/ui 와 같은 규칙을 쓰도록 @repo/lib 에 둔다.
export { buildSigninPath, sanitizeReturnPath } from "@repo/lib";

// 외부 사용자 첫 가입 페이지 경로 — 가입을 마치면 returnTo 로 돌아온다.
// (재학생은 가입 단계 없이 DataGSM 로그인만으로 계정이 만들어진다)
export function buildExternalSignupPath(returnTo?: string | null) {
  const safePath = sanitizeReturnPath(returnTo);
  if (!safePath) return EXTERNAL_SIGNUP_PATH;

  const params = new URLSearchParams({ [SEARCH_PARAM_KEYS.REDIRECT]: safePath });
  return `${EXTERNAL_SIGNUP_PATH}?${params}`;
}
