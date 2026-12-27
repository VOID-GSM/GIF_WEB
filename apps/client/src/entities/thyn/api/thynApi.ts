import { apiClient } from "@repo/lib";

import type {
  BuyItemRequest,
  EquipItemsRequest,
  GetEquippedItemsResponse,
  ItemResponse,
} from "../model/type";

export const getItems = async (): Promise<ItemResponse[]> => {
  const { data } = await apiClient.get<ItemResponse[]>("/api/items");
  return data;
};

// 다른 사용자가 장착한 띤 아이템 (로그인 사용자 누구나 조회 가능)
export const getUserEquippedItems = async (
  userId: number,
): Promise<GetEquippedItemsResponse> => {
  const { data } = await apiClient.get<GetEquippedItemsResponse>(
    `/api/users/${userId}/items/equipped`,
  );
  return data;
};

export const buyItem = async (body: BuyItemRequest): Promise<ItemResponse> => {
  const { data } = await apiClient.post<ItemResponse>("/api/items/buy", body);
  return data;
};

/** 보낸 itemIds만 착용하고 나머지는 벗긴 뒤 전체 아이템을 돌려준다 */
export const equipItems = async (
  body: EquipItemsRequest,
): Promise<ItemResponse[]> => {
  const { data } = await apiClient.post<ItemResponse[]>(
    "/api/items/equip",
    body,
  );
  return data;
};
