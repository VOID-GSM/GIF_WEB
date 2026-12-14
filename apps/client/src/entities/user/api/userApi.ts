import { apiClient } from "@repo/lib";

import type {
  CurrentUserResponse,
  GithubConnectRequest,
  GithubSyncResponse,
  UserProfileResponse,
} from "../model/types";

export const getCurrentUser = async () => {
  const { data } = await apiClient.get<CurrentUserResponse>("/api/users/me");
  return data;
};

export const connectGithub = async (body: GithubConnectRequest) => {
  const { data } = await apiClient.post<CurrentUserResponse>(
    "/api/users/me/github",
    body,
  );
  return data;
};

export const disconnectGithub = async () => {
  const { data } = await apiClient.delete<CurrentUserResponse>(
    "/api/users/me/github",
  );
  return data;
};

// 동기화는 서버가 푸시마다 GitHub API 를 호출해 기본 타임아웃(10초)을 넘기기 쉽다.
const GITHUB_SYNC_TIMEOUT_MS = 60_000;

// 연동된 GitHub 커밋 수를 다시 집계해 코인을 지급받는다.
export const syncGithub = async () => {
  const { data } = await apiClient.post<GithubSyncResponse>(
    "/api/users/me/github/sync",
    undefined,
    { timeout: GITHUB_SYNC_TIMEOUT_MS },
  );
  return data;
};

// 다른 사용자의 공개 프로필. 선생님 계정·없는 사용자는 404.
export const getUserProfile = async (userId: number) => {
  const { data } = await apiClient.get<UserProfileResponse>(
    `/api/users/${userId}/profile`,
  );
  return data;
};
