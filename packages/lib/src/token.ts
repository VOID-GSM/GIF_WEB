import axios, { isAxiosError } from "axios";

import { getCookieValue, setAuthCookie } from "./cookie";
import { AUTH_COOKIE_KEYS } from "./cookie-keys";

export const REISSUE_PATH = "/api/auth/reissue";
export const LOGOUT_PATH = "/api/auth/logout";

// 여러 탭이 같은 refresh token 쿠키로 동시에 재발급하면 서버가 재사용(탈취)으로 보고
// 모든 기기에서 로그아웃시킨다. Web Locks 로 같은 origin 의 탭끼리 재발급을 한 줄로 세운다.
const REISSUE_LOCK_NAME = "gif:auth-reissue";

export interface ReissueResponse {
  accessToken: string;
  /** accessToken 유효 시간(초) */
  accessTokenExpiresIn: number;
}

// refresh token 이 만료·폐기돼 다시 로그인해야 하는 상태.
// 네트워크 오류·503 처럼 잠시 뒤 다시 시도하면 되는 실패와 구분한다.
export class SessionExpiredError extends Error {
  readonly cause: unknown;

  constructor(cause?: unknown) {
    super("세션이 만료되었습니다. 다시 로그인해 주세요.");
    this.name = "SessionExpiredError";
    this.cause = cause;
  }
}

export const isSessionExpiredError = (error: unknown): error is SessionExpiredError =>
  error instanceof SessionExpiredError;

// 인증 API 전용 클라이언트 — apiClient 의 401 인터셉터를 거치지 않아 재발급이 재귀하지 않는다.
// refresh token 은 HttpOnly 쿠키(Path=/api/auth)라 withCredentials 로만 실린다.
export const authClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 10000,
  withCredentials: true,
});

export const getAccessToken = () => getCookieValue(AUTH_COOKIE_KEYS.ACCESS_TOKEN);

// client·admin 이 공유하는 도메인 규칙(NEXT_PUBLIC_COOKIE_DOMAIN)으로 저장해야
// 한쪽에서 재발급한 토큰을 다른 쪽이 읽고, 같은 refresh token 을 다시 보내지 않는다.
export const saveAccessToken = (token: string) => {
  setAuthCookie(AUTH_COOKIE_KEYS.ACCESS_TOKEN, token);
};

// 5xx·429·네트워크 오류는 서버가 잠시 처리하지 못한 것이라 로그아웃시키지 않는다.
// 그 외 응답(401 REFRESH_TOKEN_*, 엔드포인트가 없는 서버의 404 등)은 다시 로그인해야 한다.
const isRetryableFailure = (error: unknown) => {
  if (!isAxiosError(error) || !error.response) return true;
  const { status } = error.response;
  return status >= 500 || status === 429;
};

const requestReissue = async (staleToken: string | null) => {
  // 잠금을 기다리는 사이 다른 탭이 이미 재발급했다면 그 토큰을 그대로 쓴다.
  // (같은 refresh token 을 다시 보내면 재사용으로 판정된다.)
  const current = getAccessToken();
  if (current && current !== staleToken) return current;

  try {
    const { data } = await authClient.post<ReissueResponse>(REISSUE_PATH);
    saveAccessToken(data.accessToken);
    return data.accessToken;
  } catch (error) {
    if (isRetryableFailure(error)) throw error;
    throw new SessionExpiredError(error);
  }
};

const withReissueLock = <T>(task: () => Promise<T>): Promise<T> => {
  const locks = typeof navigator === "undefined" ? undefined : navigator.locks;
  return locks
    ? (locks.request(REISSUE_LOCK_NAME, task) as Promise<T>)
    : task();
};

let pendingReissue: Promise<string> | null = null;

/**
 * refresh token 쿠키로 새 accessToken 을 받아 쿠키에 저장하고 돌려준다.
 * 같은 탭의 동시 호출은 하나의 요청으로 묶고, 다른 탭과는 Web Locks 로 순서를 맞춘다.
 *
 * @param staleToken 401 을 받은 요청에 실었던 토큰. 그새 쿠키 토큰이 바뀌었으면 재발급하지 않는다.
 * @throws {SessionExpiredError} 다시 로그인해야 할 때
 */
export const reissueAccessToken = (
  staleToken: string | null = getAccessToken(),
): Promise<string> => {
  pendingReissue ??= withReissueLock(() => requestReissue(staleToken)).finally(
    () => {
      pendingReissue = null;
    },
  );
  return pendingReissue;
};

// 서버 응답이 늦어도 로그아웃이 오래 막히지 않도록 기다리는 시간을 제한한다.
const LOGOUT_TIMEOUT_MS = 3000;

// 서버의 refresh token 을 폐기한다. 실패해도 로그아웃(쿠키 정리)은 계속돼야 하므로 에러를 삼킨다.
export const revokeRefreshToken = async () => {
  await authClient
    .post(LOGOUT_PATH, null, { timeout: LOGOUT_TIMEOUT_MS })
    .catch(() => undefined);
};
