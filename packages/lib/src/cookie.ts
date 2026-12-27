import { AUTH_COOKIE_MAX_AGE } from "./cookie-keys";

// client·admin 이 서로 다른 서브도메인이면 상위 도메인(예: `.example.com`)을 넣어 로그인 쿠키를 함께 쓴다.
// 비워 두면 현재 호스트에만 저장한다. (같은 호스트의 다른 포트는 원래 쿠키가 공유된다)
export const AUTH_COOKIE_DOMAIN = process.env.NEXT_PUBLIC_COOKIE_DOMAIN || undefined;

export const getCookieValue = (key: string): string | null => {
  if (typeof window === "undefined") return null;
  const match = document.cookie.match(
    new RegExp(`(^|;)\\s*${key}\\s*=\\s*([^;]+)`),
  );
  return match ? match[2] : null;
};

export const setCookieValue = (
  key: string,
  value: string,
  options: {
    path?: string;
    maxAge?: number;
    domain?: string;
    sameSite?: "Lax" | "Strict" | "None";
    secure?: boolean;
  } = {},
) => {
  if (typeof window === "undefined") return;
  const parts = [`${key}=${value}`];

  if (options.path) parts.push(`path=${options.path}`);
  if (options.maxAge !== undefined) parts.push(`max-age=${options.maxAge}`);
  if (options.domain) parts.push(`domain=${options.domain}`);
  if (options.sameSite) parts.push(`SameSite=${options.sameSite}`);
  if (options.secure) parts.push("Secure");

  document.cookie = parts.join("; ");
};

export const removeCookieValue = (key: string, domain?: string) => {
  if (typeof window === "undefined") return;
  document.cookie = `${key}=; path=/; max-age=0`;
  if (domain) document.cookie = `${key}=; path=/; max-age=0; domain=${domain}`;
};

// 인증 쿠키는 client·admin 이 같은 도메인 규칙으로 저장해야 한쪽에서 로그인·로그아웃한 결과가 다른 쪽에도 반영된다.
// 유지 시간 기본값은 refresh token 유효 기간 — 쿠키가 먼저 사라지면 proxy 가 로그인으로 보내 재발급할 기회가 없다.
export const setAuthCookie = (
  key: string,
  value: string,
  maxAge = AUTH_COOKIE_MAX_AGE,
) => {
  // 도메인 쿠키로 바꾸기 전 호스트 전용 쿠키가 남아 있으면 읽을 때 그 값이 먼저 잡힌다.
  if (AUTH_COOKIE_DOMAIN) removeCookieValue(key);
  setCookieValue(key, value, {
    path: "/",
    maxAge,
    sameSite: "Lax",
    domain: AUTH_COOKIE_DOMAIN,
    // 상위 도메인으로 넓혀 보내므로 HTTPS 에서는 HTTP 요청에 실리지 않게 한다. (로컬 http 개발은 제외)
    secure:
      typeof window !== "undefined" && window.location.protocol === "https:",
  });
};

// 도메인 설정 전에 현재 호스트에 저장된 쿠키가 남지 않도록 둘 다 지운다.
export const removeAuthCookie = (key: string) => {
  removeCookieValue(key, AUTH_COOKIE_DOMAIN);
};
