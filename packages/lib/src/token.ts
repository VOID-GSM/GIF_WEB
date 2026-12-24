import axios, { type AxiosRequestConfig, isAxiosError } from "axios";

import { clearAuthCookies } from "./auth";
import { getCookieValue, removeAuthCookie, setAuthCookie } from "./cookie";
import {
  AUTH_COOKIE_KEYS,
  AUTH_COOKIE_MAX_AGE,
  SIGNED_OUT_COOKIE_KEY,
} from "./cookie-keys";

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

// 로그아웃이 시작돼 재발급 결과를 버린 경우. 로그인 페이지로 보내지 않고 원래 요청만 실패시킨다.
export class ReissueCancelledError extends Error {
  constructor() {
    super("로그아웃 중이라 토큰 재발급을 취소했습니다.");
    this.name = "ReissueCancelledError";
  }
}

// 인증 API 전용 클라이언트 — apiClient 의 401 인터셉터를 거치지 않아 재발급이 재귀하지 않는다.
// refresh token 은 HttpOnly 쿠키(Path=/api/auth)라 withCredentials 로만 실린다.
export const authClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 10000,
  withCredentials: true,
});

export const getAccessToken = () => getCookieValue(AUTH_COOKIE_KEYS.ACCESS_TOKEN);

// refresh token 은 로그인 시점부터 기간이 고정이라, 그 만료 시각을 쿠키로 남겨 둔다.
const startSessionClock = () => {
  const expiresAt = Date.now() + AUTH_COOKIE_MAX_AGE * 1000;
  setAuthCookie(AUTH_COOKIE_KEYS.SESSION_EXPIRES_AT, String(expiresAt));
};

// 로그인 시점 기준 세션의 남은 시간(초). 만료 시각을 모르면 null.
const getRemainingSessionAge = () => {
  const expiresAt = Number(getCookieValue(AUTH_COOKIE_KEYS.SESSION_EXPIRES_AT));
  if (!Number.isFinite(expiresAt) || expiresAt <= 0) return null;
  return Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
};

/**
 * accessToken 을 쿠키에 저장한다. 쿠키 수명은 늘리지 않고 로그인 시점 기준 남은 시간만큼 둔다.
 * (재발급마다 14일씩 늘리면 refresh token 이 만료된 뒤에도 쿠키가 남아 로그인 상태로 그려진다)
 * client·admin 이 공유하는 도메인 규칙(NEXT_PUBLIC_COOKIE_DOMAIN)으로 저장해야
 * 한쪽에서 재발급한 토큰을 다른 쪽이 읽고, 같은 refresh token 을 다시 보내지 않는다.
 */
export const saveAccessToken = (token: string) => {
  let maxAge = getRemainingSessionAge();
  // 만료 시각을 남기기 전에 로그인한 세션은 지금부터 계산하고, 이후로는 늘리지 않는다.
  if (maxAge === null) {
    startSessionClock();
    maxAge = AUTH_COOKIE_MAX_AGE;
  }
  setAuthCookie(AUTH_COOKIE_KEYS.ACCESS_TOKEN, token, maxAge);
};

// 5xx·429·네트워크 오류는 서버가 잠시 처리하지 못한 것이라 로그아웃시키지 않는다.
// 그 외 응답(401 REFRESH_TOKEN_*, 엔드포인트가 없는 서버의 404 등)은 다시 로그인해야 한다.
const isRetryableFailure = (error: unknown) => {
  if (!isAxiosError(error) || !error.response) return true;
  const { status } = error.response;
  return status >= 500 || status === 429;
};

// 서버는 요청을 받으면 refresh token 을 교체(rotation)하므로, 응답의 Set-Cookie 를 놓치면
// 브라우저에 남은 이전 토큰이 다음 재발급에서 재사용으로 판정돼 모든 기기가 로그아웃된다.
// - 클라이언트 타임아웃으로 끊지 않는다. (서버는 이미 교체를 끝냈을 수 있다)
// - keepalive fetch 로 보내 도중에 새로고침·페이지 이동을 해도 응답 쿠키를 받게 한다.
const REISSUE_REQUEST_CONFIG = {
  adapter: "fetch",
  fetchOptions: { keepalive: true },
  timeout: 0,
} satisfies AxiosRequestConfig;

// 다른 탭·앱에서 로그아웃했거나 로그인을 거부해 다시 로그인하기 전까지 재발급하면 안 되는 상태
export const isSignedOut = () => getCookieValue(SIGNED_OUT_COOKIE_KEY) !== null;

// 이 탭의 세션 세대 — 로그아웃할 때마다 올린다.
// 로그아웃 전에 시작한 재발급의 응답이 늦게 와도 세대가 바뀌었으면 저장하지 않고 버린다.
let sessionGeneration = 0;
let isLoggingOut = false;

const isStale = (generation: number) =>
  isLoggingOut || generation !== sessionGeneration;

const requestReissue = async (staleToken: string | null, generation: number) => {
  if (isStale(generation)) throw new ReissueCancelledError();
  if (isSignedOut()) throw new SessionExpiredError();

  // 잠금을 기다리는 사이 다른 탭이 이미 재발급했다면 그 토큰을 그대로 쓴다.
  // (같은 refresh token 을 다시 보내면 재사용으로 판정된다.)
  const current = getAccessToken();
  if (current && current !== staleToken) return current;

  let data: ReissueResponse;
  try {
    ({ data } = await authClient.post<ReissueResponse>(
      REISSUE_PATH,
      null,
      REISSUE_REQUEST_CONFIG,
    ));
  } catch (error) {
    if (isRetryableFailure(error)) throw error;
    throw new SessionExpiredError(error);
  }

  // 응답을 기다리는 사이 로그아웃했으면 로그아웃한 사용자의 토큰을 다시 저장하지 않는다.
  if (isStale(generation) || isSignedOut()) throw new ReissueCancelledError();
  saveAccessToken(data.accessToken);
  return data.accessToken;
};

/**
 * 같은 origin 의 탭끼리 하나씩 실행한다. (재발급·폐기가 겹치지 않게)
 * waitMs 를 넘기면 잠금을 오래 기다리지 않고 잠금 없이 실행한다.
 */
const withReissueLock = <T>(
  task: () => Promise<T>,
  waitMs?: number,
): Promise<T> => {
  const locks = typeof navigator === "undefined" ? undefined : navigator.locks;
  if (!locks) return task();
  if (waitMs === undefined) {
    return locks.request(REISSUE_LOCK_NAME, task) as Promise<T>;
  }

  let started = false;
  const signal = AbortSignal.timeout(waitMs);
  const run = () => {
    started = true;
    return task();
  };
  return (locks.request(REISSUE_LOCK_NAME, { signal }, run) as Promise<T>).catch(
    (error: unknown) => {
      if (started || !signal.aborted) throw error;
      return task();
    },
  );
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
  const generation = sessionGeneration;
  pendingReissue ??= withReissueLock(() =>
    requestReissue(staleToken, generation),
  ).finally(
    () => {
      pendingReissue = null;
    },
  );
  return pendingReissue;
};

// 서버 응답이 늦어도 로그아웃이 오래 막히지 않도록 기다리는 시간을 제한한다.
const LOGOUT_TIMEOUT_MS = 3000;
const LOGOUT_ATTEMPTS = 2;
// 진행 중인 재발급이 잠금을 오래 쥐고 있어도 로그아웃은 이 시간 뒤에 진행한다.
// (그 재발급의 응답은 세션 세대·로그아웃 표시로 버려진다)
const LOGOUT_LOCK_WAIT_MS = 5000;

/**
 * 서버의 refresh token 을 폐기한다. 일시적 실패(타임아웃·5xx·네트워크)는 한 번 더 시도한다.
 * 실패해도 로그아웃(쿠키 정리)은 계속돼야 하므로 에러 대신 성공 여부를 돌려준다.
 */
export const revokeRefreshToken = async (): Promise<boolean> => {
  for (let attempt = 1; attempt <= LOGOUT_ATTEMPTS; attempt += 1) {
    try {
      await authClient.post(LOGOUT_PATH, null, { timeout: LOGOUT_TIMEOUT_MS });
      return true;
    } catch (error) {
      if (!isRetryableFailure(error)) return false;
    }
  }
  return false;
};

const markSignedOut = () => setAuthCookie(SIGNED_OUT_COOKIE_KEY, "1");

/**
 * 로그인(OAuth 콜백)으로 받은 accessToken 을 저장하고, 세션 만료 시각을 지금부터 다시 잰다.
 * 로그아웃 표시를 지워 이 세션부터 재발급을 다시 허용한다.
 */
export const startAuthSession = (accessToken: string) => {
  removeAuthCookie(SIGNED_OUT_COOKIE_KEY);
  startSessionClock();
  saveAccessToken(accessToken);
};

/**
 * OAuth 콜백 응답을 받은 뒤 프론트에서 로그인을 거부할 때(관리자 아님·3학년 등) 호출한다.
 * 콜백이 200 을 준 시점에 서버는 이미 refresh token 쿠키를 그 계정 것으로 바꿨을 수 있어,
 * 그대로 두면 쓰던 계정의 accessToken 이 만료될 때 거부한 계정의 토큰으로 재발급된다.
 * 방금 발급된 refresh token 을 폐기하고, 폐기가 실패해도 다시 로그인할 때까지 재발급하지 않도록 표시를 남긴다.
 * 인증 쿠키는 client·admin 이 공유하므로 지우지 않는다.
 */
export const discardIssuedSession = async (): Promise<void> => {
  markSignedOut();
  await withReissueLock(() => revokeRefreshToken(), LOGOUT_LOCK_WAIT_MS);
};

/**
 * 로그아웃 — 진행 중인 재발급 결과를 버리고, refresh token 을 폐기한 뒤 인증 쿠키를 지운다.
 * 폐기가 실패해도 로그아웃 표시가 남아 다시 로그인할 때까지 어느 탭에서도 재발급하지 않는다.
 * @returns refresh token 폐기 성공 여부
 */
export const endAuthSession = async (): Promise<boolean> => {
  sessionGeneration += 1;
  isLoggingOut = true;
  markSignedOut();
  try {
    // 다른 탭의 재발급과 겹치지 않도록 같은 잠금 안에서 폐기·쿠키 삭제를 한다.
    return await withReissueLock(async () => {
      const revoked = await revokeRefreshToken();
      clearAuthCookies();
      return revoked;
    }, LOGOUT_LOCK_WAIT_MS);
  } finally {
    isLoggingOut = false;
  }
};
