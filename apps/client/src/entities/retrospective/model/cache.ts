import type { QueryClient } from "@tanstack/react-query";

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

// 상세 캐시와 목록 캐시(전체 목록·사용자별 목록)의 해당 회고록만 고친다.
// 목록을 통째로 무효화하면 필터별 목록을 모두 다시 불러오므로 직접 갱신한다.
export function updateRetrospectiveReaction(
  queryClient: QueryClient,
  id: number,
  updater: (
    current: RetrospectiveReactionFields,
  ) => RetrospectiveReactionFields,
) {
  queryClient.setQueryData<DetailRetrospectiveResponse>(
    retrospectiveQueryKeys.detail(id),
    (old) => (old ? { ...old, ...updater(old) } : old),
  );

  queryClient.setQueriesData<unknown>(
    { queryKey: retrospectiveQueryKeys.all },
    (old: unknown) => {
      if (!isPageResponse(old)) return old;
      if (!old.content.some((item) => item.id === id)) return old;
      return {
        ...old,
        content: old.content.map((item) =>
          item.id === id ? { ...item, ...updater(item) } : item,
        ),
      };
    },
  );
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
