import type { QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { toast } from "sonner";

import { retrospectiveReportQueryKeys } from "../model/queryKeys";

export const isRetrospectiveNotFound = (error: unknown) =>
  isAxiosError(error) && error.response?.status === 404;

// 목록을 보는 사이 작성자나 다른 관리자가 글을 지웠으면(404) 다시 눌러도 실패하므로,
// 목록을 새로 불러와 없는 글을 치운다.
export function handleModerateError(
  error: unknown,
  queryClient: QueryClient,
  fallbackMessage: string,
) {
  if (!isRetrospectiveNotFound(error)) {
    toast.error(fallbackMessage);
    return;
  }
  queryClient.invalidateQueries({ queryKey: retrospectiveReportQueryKeys.all });
  toast.error("이미 삭제된 회고록입니다.");
}
