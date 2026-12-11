"use client";

import { isNoticeVisible } from "../lib/noticeVisibility";
import { useGetNotices } from "./useGetNotices";
import { useNoticeViewer } from "./useNoticeViewer";

interface UseVisibleNoticesOptions {
  /** true면 학생회에게는 거르지 않은 전체 목록을 준다 (공지 목록 화면용) */
  includeAllForCouncil?: boolean;
}

/**
 * 내 학년·팀이 대상인 공지만 남겨 돌려준다.
 * 서버가 대상과 무관하게 전체 공지를 내려주므로, 노출 지점(목록·배너)은 이 훅을 써야 한다.
 * 배너처럼 "나한테 온 공지"만 보여야 하는 곳은 학생회도 걸러진 목록을 받는다.
 */
export function useVisibleNotices({
  includeAllForCouncil = false,
}: UseVisibleNoticesOptions = {}) {
  const { data: notices, isPending, isError } = useGetNotices();
  const { viewer, isPending: isViewerPending } = useNoticeViewer();

  // 내 정보가 오기 전에 거르면 학년·팀 대상 공지가 잠깐 사라졌다 나타난다.
  const showAll = includeAllForCouncil && viewer.isCouncil;
  const visibleNotices = showAll
    ? notices
    : notices?.filter((notice) => isNoticeVisible(notice, viewer));

  return {
    data: isViewerPending ? undefined : visibleNotices,
    isPending: isPending || isViewerPending,
    isError,
  };
}
