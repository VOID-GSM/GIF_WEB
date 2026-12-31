import {
  matchQuery,
  type QueryClient,
  type QueryKey,
} from "@tanstack/react-query";

import { retrospectiveQueryKeys } from "./queryKeys";
import type {
  DetailRetrospectiveResponse,
  ListRetrospectiveResponse,
  RetrospectivePageResponse,
} from "./type";

type RetrospectiveReactionFields = Pick<
  ListRetrospectiveResponse,
  "likeCount" | "liked" | "commentCount"
>;

const isPageResponse = (data: unknown): data is RetrospectivePageResponse =>
  typeof data === "object" &&
  data !== null &&
  Array.isArray((data as RetrospectivePageResponse).content);

// 캐시 값을 고치되, 이미 "다시 불러와야 함"으로 표시된 쿼리는 그 표시를 지킨다.
// setQueryData 는 값이 같아도 isInvalidated 를 지우고 갱신 시각을 현재로 바꾸므로,
// 북마크 직후 무효화된 목록이 좋아요 한 번에 최신으로 취급되는 일을 막는다.
function patchQueryData(
  queryClient: QueryClient,
  queryKey: QueryKey,
  next: unknown,
  wasInvalidated: boolean,
) {
  queryClient.setQueryData(queryKey, next);
  if (wasInvalidated) {
    void queryClient.invalidateQueries({
      queryKey,
      exact: true,
      refetchType: "none",
    });
  }
}

// 상세 캐시와 목록 캐시(전체 목록·사용자별 목록)의 해당 회고록만 고친다.
// 목록을 통째로 무효화하면 필터별 목록을 모두 다시 불러오므로 직접 갱신한다.
// 바꿀 게 없는 캐시는 건드리지 않는다.
export function updateRetrospectiveReaction(
  queryClient: QueryClient,
  id: number,
  updater: (
    current: RetrospectiveReactionFields,
  ) => RetrospectiveReactionFields,
) {
  const detailKey = retrospectiveQueryKeys.detail(id);

  for (const query of queryClient
    .getQueryCache()
    .findAll({ queryKey: retrospectiveQueryKeys.all })) {
    const old = query.state.data;
    const wasInvalidated = query.state.isInvalidated;

    if (matchQuery({ queryKey: detailKey, exact: true }, query)) {
      const detail = old as DetailRetrospectiveResponse | undefined;
      if (!detail) continue;
      patchQueryData(
        queryClient,
        query.queryKey,
        { ...detail, ...updater(detail) },
        wasInvalidated,
      );
      continue;
    }

    if (!isPageResponse(old)) continue;
    if (!old.content.some((item) => item.id === id)) continue;
    patchQueryData(
      queryClient,
      query.queryKey,
      {
        ...old,
        content: old.content.map((item) =>
          item.id === id ? { ...item, ...updater(item) } : item,
        ),
      },
      wasInvalidated,
    );
  }
}

export function changeCommentCount(
  queryClient: QueryClient,
  id: number,
  delta: number,
) {
  updateRetrospectiveReaction(queryClient, id, ({ commentCount }) => ({
    commentCount:
      commentCount === undefined
        ? undefined
        : Math.max(0, commentCount + delta),
  }));
}
