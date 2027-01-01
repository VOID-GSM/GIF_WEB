"use client";

import { useEffect } from "react";

// 저장 안 한 변경이 있을 때 이탈을 막는다(ScoreItemGradeView 패턴).
// - 새로고침·탭 닫기: beforeunload (브라우저가 정한 확인창만 띄울 수 있다)
// - 앱 안 링크(탭·사이드바 등): 캡처 단계에서 a 클릭을 막고 onBlocked 를 부른다.
//   확인을 받은 뒤 proceed 를 부르면 막았던 링크를 다시 눌러 원래대로 이동한다.
// onBlocked 는 렌더마다 바뀌지 않는 함수여야 한다.
export function useUnsavedChangesGuard(
  isDirty: boolean,
  onBlocked: (proceed: () => void) => void,
) {
  useEffect(() => {
    if (!isDirty) return;
    let isProceeding = false;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();

    const handleClick = (e: MouseEvent) => {
      if (isProceeding) return;
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as HTMLElement | null)?.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement) || anchor.target === "_blank") return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;
      e.preventDefault();
      e.stopPropagation();
      onBlocked(() => {
        isProceeding = true;
        anchor.click();
        isProceeding = false;
      });
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    document.addEventListener("click", handleClick, true);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      document.removeEventListener("click", handleClick, true);
    };
  }, [isDirty, onBlocked]);
}
