"use client";

import { useQueries } from "@tanstack/react-query";

import { getUserProfile } from "../api/userApi";

export const userProfileQueryKey = (userId: number) =>
  ["user", "profile", userId] as const;

// 여러 사용자의 프로필 이미지를 한 번에 — userId → URL(없으면 null) 맵을 돌려준다.
// 프로필은 로그인 사용자만 조회할 수 있어 enabled 로 막고, 실패해도 이름 글자로 대신하므로 재시도하지 않는다.
export function useUserProfileImages(
  userIds: number[],
  { enabled = true }: { enabled?: boolean } = {},
) {
  return useQueries({
    queries: userIds.map((userId) => ({
      queryKey: userProfileQueryKey(userId),
      queryFn: () => getUserProfile(userId),
      enabled,
      retry: false,
      staleTime: 5 * 60 * 1000,
    })),
    combine: (results) => {
      const images: Record<number, string | null> = {};
      results.forEach((result, index) => {
        if (result.data) images[userIds[index]] = result.data.profileImageUrl;
      });
      return images;
    },
  });
}
