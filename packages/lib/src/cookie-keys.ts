// 인증 쿠키 이름 — 앱(COOKIE_KEYS)과 lib(토큰 첨부·로그아웃)이 모두 이 상수를 쓴다.
// 다른 모듈을 import 하지 않아 proxy·서버 컴포넌트에서도 `@repo/lib/cookie-keys` 로 가볍게 가져다 쓸 수 있다.
export const AUTH_COOKIE_KEYS = {
  ACCESS_TOKEN: "access_token",
  CLIENT_ROLE: "client_role",
  ACCOUNT_TYPE: "account_type",
  // 로그인 시점 기준 세션 만료 시각(epoch ms) — 재발급할 때 쿠키 수명을 늘리지 않고 남은 시간만큼만 둔다.
  SESSION_EXPIRES_AT: "session_expires_at",
} as const;

// 인증 쿠키 유지 시간(초) — 서버 refresh token 유효 기간(14일, 로그인 시점 기준 고정)과 맞춘다.
// accessToken 자체는 1시간이면 만료되지만, 쿠키가 먼저 사라지면 proxy 가 로그인 페이지로 보내
// refresh token 으로 재발급할 기회가 없어진다. 만료된 accessToken 은 401 → 재발급으로 바꾼다.
// 재발급한 토큰은 이 기간을 새로 주지 않고 로그인 시점부터 남은 시간만 쓴다(SESSION_EXPIRES_AT).
export const AUTH_COOKIE_MAX_AGE = 60 * 60 * 24 * 14;

// 로그아웃 표시 — refresh token 폐기 요청이 실패해 HttpOnly 쿠키가 남아도, 다시 로그인할 때까지
// 어느 탭·앱에서도 재발급하지 않게 공유 쿠키로 남긴다. 로그아웃 때 지우면 안 되므로 AUTH_COOKIE_KEYS 에 넣지 않는다.
export const SIGNED_OUT_COOKIE_KEY = "signed_out";
