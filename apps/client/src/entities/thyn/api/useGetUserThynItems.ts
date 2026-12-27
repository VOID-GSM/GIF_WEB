"use client";

import { useQuery } from "@tanstack/react-query";

import { getUserEquippedItems } from "./thynApi";
import { useGetThynItems } from "./useGetThynItems";
import type { ThynItem } from "../model/type";

// 다른 사용자가 장착한 띤 아이템을 ThynAvatar 에 그릴 수 있는 형태로 돌려준다.
// 장착 API 는 itemKey(로컬 SVG·위치 정보)를 주지 않아 전체 아이템 목록과 id 로 맞춘다.
export function useGetUserThynItems(
  userId: number,
  { enabled = true }: { enabled?: boolean } = {},
) {
  const equippedQuery = useQuery({
    queryKey: ["thyn", "equipped", userId],
    queryFn: () => getUserEquippedItems(userId),
    enabled,
  });
  const catalogQuery = useGetThynItems();

  const equippedIds = new Set(
    Object.values(equippedQuery.data?.equipped ?? {}).map(
      (item) => item?.itemId,
    ),
  );
  const items: ThynItem[] = (catalogQuery.data ?? []).filter((item) =>
    equippedIds.has(item.id),
  );

  return {
    items,
    isLoading: equippedQuery.isLoading || catalogQuery.isLoading,
    isError: equippedQuery.isError || catalogQuery.isError,
  };
}
