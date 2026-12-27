"use client";

import { useQuery } from "@tanstack/react-query";

import { getMe } from "../api";

export function useGetMe({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: ["auth", "me"],
    queryFn: () => getMe().then((res) => res.data),
    enabled,
  });
}
