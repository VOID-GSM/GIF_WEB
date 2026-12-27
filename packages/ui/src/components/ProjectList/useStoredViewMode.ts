"use client";

import { useCallback, useSyncExternalStore } from "react";

export type ProjectViewMode = "grid" | "list";

const VIEW_MODE_STORAGE_KEY = "projectListViewMode";

let listeners: Array<() => void> = [];

function subscribe(onChange: () => void) {
  listeners.push(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners = listeners.filter((listener) => listener !== onChange);
    window.removeEventListener("storage", onChange);
  };
}

function getSnapshot(): ProjectViewMode {
  return window.localStorage.getItem(VIEW_MODE_STORAGE_KEY) === "list"
    ? "list"
    : "grid";
}

// 서버에서는 기본값(그리드)으로 그린다 — 리스트를 고른 사용자는 하이드레이션 직후 한 번 바뀐다.
function getServerSnapshot(): ProjectViewMode {
  return "grid";
}

// 프로젝트 목록 보기 방식(그리드/리스트)을 localStorage 에 저장/복원한다.
export function useStoredViewMode() {
  const viewMode = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const setViewMode = useCallback((next: ProjectViewMode) => {
    window.localStorage.setItem(VIEW_MODE_STORAGE_KEY, next);
    listeners.forEach((listener) => listener());
  }, []);

  return { viewMode, setViewMode };
}
