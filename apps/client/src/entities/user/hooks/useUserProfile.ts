"use client";

import { useQueries, useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";

import { getUserProfile } from "../api/userApi";

export const USER_PROFILE_QUERY_KEY = (userId: number) =>
  ["user", "profile", userId] as const;

export const isProfileNotFoundError = (error: unknown) =>
  isAxiosError(error) && error.response?.status === 404;

const userProfileQuery = (userId: number) => ({
  queryKey: USER_PROFILE_QUERY_KEY(userId),
  queryFn: () => getUserProfile(userId),
  enabled: Number.isInteger(userId) && userId > 0,
  // 없는 사용자·선생님 계정(404)은 다시 요청해도 결과가 같다.
  // 그 외 오류는 앱 기본값(retry: 1)처럼 한 번만 다시 시도한다 — 팀원 수만큼 요청이 나가기 때문.
  retry: (failureCount: number, error: unknown) =>
    !isProfileNotFoundError(error) && failureCount < 1,
});

export function useGetUserProfile(userId: number) {
  return useQuery(userProfileQuery(userId));
}

// 여러 사용자의 프로필 이미지 (팀원 배지용). 프로필 페이지와 캐시를 공유한다.
// 아직 불러오는 중이거나 실패한 사용자는 맵에 없다.
export function useGetUserProfileImages(userIds: number[]) {
  return useQueries({
    queries: userIds.map(userProfileQuery),
    combine: (results) =>
      new Map(
        results.flatMap((result) =>
          result.data
            ? [[result.data.id, result.data.profileImageUrl] as const]
            : [],
        ),
      ),
  });
}
