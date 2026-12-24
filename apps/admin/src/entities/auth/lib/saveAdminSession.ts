import { AUTH_COOKIE_KEYS, startAuthSession } from "@repo/lib";

import { deleteCookie } from "@/shared/utils";

// 로그인 응답의 accessToken 으로 admin 세션을 시작한다. 호출 전에 role === "ADMIN" 인지 먼저 확인해야 한다.
export function saveAdminSession(accessToken: string) {
  startAuthSession(accessToken);
  // client 에 남아 있던 이전 계정의 역할 쿠키가 새 토큰과 섞이지 않도록 지운다.
  deleteCookie(AUTH_COOKIE_KEYS.CLIENT_ROLE);
  deleteCookie(AUTH_COOKIE_KEYS.ACCOUNT_TYPE);
}
