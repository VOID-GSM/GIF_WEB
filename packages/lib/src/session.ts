import { buildSigninPath, clearAuthCookies, getCurrentPath } from "./auth";
import { clearPushSyncFlag } from "./push/lib";

// 화면이 로그인 상태로 그려졌는지.
// 토큰 쿠키가 사라진 뒤의 401 도 세션 만료로 보고 재발급·로그인 이동을 하기 위해 쓴다.
// 비로그인 화면을 그리는 앱(client 공개 페이지)은 false 로 알려 준다.
let isSessionExpected = true;

export const setSessionExpected = (expected: boolean) => {
  isSessionExpected = expected;
};

// 401 을 세션 만료로 볼지 — 토큰을 보냈거나, 화면이 로그인 상태인데 토큰 없이 나간 요청이 대상이다.
// 비로그인 화면에서 토큰 없이 보낸 요청의 401 은 만료가 아니므로 각 요청에서 처리한다.
export const isSessionExpiry = (status: number | undefined, hadToken: boolean) =>
  status === 401 && (hadToken || isSessionExpected);

// 로그인 없이 접근 가능한 경로 (리다이렉트 루프 방지)
const PUBLIC_PATHS = ["/signin", "/callback"];

export const redirectToSignIn = () => {
  if (typeof window === "undefined") return;

  // 만료된 인증 정보 제거
  clearAuthCookies();
  clearPushSyncFlag();

  const isPublic = PUBLIC_PATHS.some((path) =>
    window.location.pathname.startsWith(path),
  );
  if (isPublic) return;

  // 다시 로그인하면 보던 페이지로 돌아올 수 있도록 현재 경로를 넘긴다.
  window.location.href = buildSigninPath(getCurrentPath());
};
