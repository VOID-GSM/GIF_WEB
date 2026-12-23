import { removeAuthCookie, setAuthCookie } from "@repo/lib";

// 인증 쿠키는 NEXT_PUBLIC_COOKIE_DOMAIN 규칙을 따라 client·admin 이 함께 쓴다.
export function setCookie(name: string, value: string, maxAge = 3600): void {
  setAuthCookie(name, value, maxAge);
}

export function getCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie.match(
    new RegExp(`(^|;)\\s*${name}\\s*=\\s*([^;]+)`),
  );
  return match ? match[2] : undefined;
}

export function deleteCookie(name: string): void {
  removeAuthCookie(name);
}
