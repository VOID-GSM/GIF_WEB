"use client";

import { useCallback, useSyncExternalStore } from "react";

const DISMISSED_NOTICE_KEY = "dismissedNoticeId";

let listeners: Array<() => void> = [];

function subscribe(onChange: () => void) {
  listeners.push(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners = listeners.filter((listener) => listener !== onChange);
    window.removeEventListener("storage", onChange);
  };
}

const getSnapshot = () => window.localStorage.getItem(DISMISSED_NOTICE_KEY);
const getServerSnapshot = () => null;

// 메인 공지 배너에서 닫은 공지 id 를 기억한다.
// 가장 최근 공지 하나만 기억하므로, 더 새 공지가 올라오면 배너가 다시 보인다.
export function useDismissedNotice() {
  const dismissedId = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const dismiss = useCallback((noticeId: number | string) => {
    window.localStorage.setItem(DISMISSED_NOTICE_KEY, String(noticeId));
    listeners.forEach((listener) => listener());
  }, []);

  const isDismissed = useCallback(
    (noticeId: number | string) => dismissedId === String(noticeId),
    [dismissedId],
  );

  return { isDismissed, dismiss };
}
