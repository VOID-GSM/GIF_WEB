"use client";

import { useQueries } from "@tanstack/react-query";

import { getMemberProfile } from "../api";

// 팀원 프로필 이미지 — userId → URL(없으면 null) 맵. 실패하면 이름 글자로 대신하므로 재시도하지 않는다.
export function useMemberProfileImages(userIds: number[]) {
  return useQueries({
    queries: userIds.map((userId) => ({
      queryKey: ["user", "profile", userId],
      queryFn: () => getMemberProfile(userId),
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
