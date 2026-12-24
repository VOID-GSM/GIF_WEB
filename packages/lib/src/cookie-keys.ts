// 인증 쿠키 이름 — 앱(COOKIE_KEYS)과 lib(토큰 첨부·로그아웃)이 모두 이 상수를 쓴다.
// 다른 모듈을 import 하지 않아 proxy·서버 컴포넌트에서도 `@repo/lib/cookie-keys` 로 가볍게 가져다 쓸 수 있다.
export const AUTH_COOKIE_KEYS = {
  ACCESS_TOKEN: "access_token",
  CLIENT_ROLE: "client_role",
  ACCOUNT_TYPE: "account_type",
} as const;

// 인증 쿠키 유지 시간(초) — 서버 refresh token 유효 기간(14일, 로그인 시점 기준 고정)과 맞춘다.
// accessToken 자체는 1시간이면 만료되지만, 쿠키가 먼저 사라지면 proxy 가 로그인 페이지로 보내
// refresh token 으로 재발급할 기회가 없어진다. 만료된 accessToken 은 401 → 재발급으로 바꾼다.
export const AUTH_COOKIE_MAX_AGE = 60 * 60 * 24 * 14;
