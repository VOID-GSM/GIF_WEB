import axios, { type InternalAxiosRequestConfig } from "axios";

import { isSessionExpiry, redirectToSignIn } from "./session";
import { getAccessToken, isSessionExpiredError, reissueAccessToken } from "./token";

export * from "./cookie";
export { setGuestPathMatcher, setSessionExpected } from "./session";

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

// 요청에 실었던 accessToken (Bearer 접두사 제외)
const getSentToken = (config: RetriableConfig | undefined) => {
  const authorization = config?.headers?.Authorization;
  if (typeof authorization !== "string") return null;
  return authorization.replace(/^Bearer\s+/i, "") || null;
};

// 로그인·OAuth 콜백 등 인증 API 의 401 은 세션 만료가 아니라 그 요청 자체의 실패다.
// 재발급하면 남아 있던 이전 계정의 refresh token 으로 로그인될 수 있어 원래 401 을 그대로 넘긴다.
const AUTH_API_PATTERN = /^(?:[a-z][a-z\d+.-]*:\/\/[^/]+)?\/api\/auth\//i;
const isAuthRequest = (config: RetriableConfig | undefined) =>
  AUTH_API_PATTERN.test(config?.url ?? "");

apiClient.interceptors.response.use(
  (res) => res,
  async (error) => {
    // 세션 만료(401)일 때만 재발급한다.
    // 403(권한 없음/금지)은 인증은 유효한 상태이므로 각 요청의 onError(토스트 등)에서 처리하도록 그대로 전파한다.
    const config = error?.config as RetriableConfig | undefined;
    const sentToken = getSentToken(config);
    if (
      isAuthRequest(config) ||
      !isSessionExpiry(error?.response?.status, Boolean(sentToken))
    ) {
      return Promise.reject(error);
    }

    // 재발급한 토큰으로 다시 보냈는데도 401 이면 더 시도하지 않는다.
    if (!config || config._retried) {
      redirectToSignIn();
      return Promise.reject(error);
    }

    let token: string;
    try {
      token = await reissueAccessToken(sentToken);
    } catch (reissueError) {
      // refresh token 도 만료됐으면 다시 로그인한다.
      // 네트워크 오류·503 등 일시적 실패는 로그아웃시키지 않고 원래 401 을 호출 측에 넘긴다.
      if (isSessionExpiredError(reissueError)) redirectToSignIn();
      return Promise.reject(error);
    }

    // 새 토큰으로 한 번만 다시 보낸다. 그 결과(성공·403·500 등)는 그대로 호출 측에 전달된다.
    config._retried = true;
    config.headers.Authorization = `Bearer ${token}`;
    return apiClient(config);
  },
);
