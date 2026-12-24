import { AUTH_COOKIE_MAX_AGE } from "@repo/lib/cookie-keys";

// 인증 쿠키(토큰·계정 유형·역할)가 쓰므로 기본 유지 시간을 refresh token 유효 기간과 맞춘다.
export function setCookie(name: string, value: string, maxAge = AUTH_COOKIE_MAX_AGE): void {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=${value}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

export function getCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie.match(
    new RegExp(`(^|;)\\s*${name}\\s*=\\s*([^;]+)`),
  );
  return match ? match[2] : undefined;
}

export function deleteCookie(name: string): void {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=; path=/; max-age=0`;
}
