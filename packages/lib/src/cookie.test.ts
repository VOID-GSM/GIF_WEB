import { describe, expect, it, vi } from "vitest";

import {
  getCookieValue,
  removeAuthCookie,
  removeCookieValue,
  setAuthCookie,
  setCookieValue,
} from "./cookie";
import { AUTH_COOKIE_MAX_AGE } from "./cookie-keys";

// document.cookie 는 읽을 때 속성(path, max-age 등)을 돌려주지 않아, 실제로 쓰인 문자열을 확인한다.
const captureCookieWrite = () => {
  const writes: string[] = [];
  vi.spyOn(document, "cookie", "set").mockImplementation((value) => {
    writes.push(value);
  });
  return writes;
};

// AUTH_COOKIE_DOMAIN 은 모듈을 불러올 때 환경변수에서 한 번 읽으므로, 값을 바꾼 뒤 다시 불러온다.
const importCookieWithDomain = async (domain: string) => {
  vi.stubEnv("NEXT_PUBLIC_COOKIE_DOMAIN", domain);
  vi.resetModules();
  return import("./cookie.js");
};

describe("setCookieValue: 쿠키 속성 직렬화", () => {
  it("전달한 속성을 모두 붙인다", () => {
    const writes = captureCookieWrite();

    setCookieValue("client_role", "STUDENT", {
      path: "/",
      maxAge: 3600,
      domain: "gif.test",
      sameSite: "Lax",
    });

    expect(writes).toEqual([
      "client_role=STUDENT; path=/; max-age=3600; domain=gif.test; SameSite=Lax",
    ]);
  });

  it("maxAge 0 도 즉시 만료로 붙인다", () => {
    const writes = captureCookieWrite();

    setCookieValue("a", "b", { maxAge: 0 });

    expect(writes).toEqual(["a=b; max-age=0"]);
  });

  it("secure 면 Secure 를 붙이고, 주지 않은 속성은 붙이지 않는다", () => {
    const writes = captureCookieWrite();

    setCookieValue("a", "b", { secure: true });

    expect(writes).toEqual(["a=b; Secure"]);
  });
});

describe("removeCookieValue", () => {
  it("도메인이 없으면 현재 호스트 쿠키만 지운다", () => {
    const writes = captureCookieWrite();

    removeCookieValue("a");

    expect(writes).toEqual(["a=; path=/; max-age=0"]);
  });

  it("도메인이 있으면 호스트 쿠키와 도메인 쿠키를 모두 지운다", () => {
    const writes = captureCookieWrite();

    removeCookieValue("a", "gif.test");

    expect(writes).toEqual([
      "a=; path=/; max-age=0",
      "a=; path=/; max-age=0; domain=gif.test",
    ]);
  });
});

describe("setAuthCookie / removeAuthCookie: 인증 쿠키 도메인 규칙", () => {
  it("도메인 설정이 없으면 현재 호스트에 저장하고, HTTPS 에서는 Secure 를 붙인다", () => {
    const writes = captureCookieWrite();

    setAuthCookie("access_token", "t");

    expect(writes).toEqual([
      `access_token=t; path=/; max-age=${AUTH_COOKIE_MAX_AGE}; SameSite=Lax; Secure`,
    ]);
  });

  it("HTTP(로컬 개발)에서는 Secure 를 붙이지 않는다", () => {
    vi.stubGlobal("location", { protocol: "http:" });
    const writes = captureCookieWrite();

    setAuthCookie("access_token", "t", 60);

    expect(writes).toEqual([
      "access_token=t; path=/; max-age=60; SameSite=Lax",
    ]);
  });

  it("도메인 설정이 있으면 남아 있는 호스트 쿠키를 먼저 지우고 도메인 쿠키로 저장한다", async () => {
    const cookie = await importCookieWithDomain("gif.test");
    const writes = captureCookieWrite();

    cookie.setAuthCookie("access_token", "t");

    expect(cookie.AUTH_COOKIE_DOMAIN).toBe("gif.test");
    expect(writes).toEqual([
      "access_token=; path=/; max-age=0",
      `access_token=t; path=/; max-age=${AUTH_COOKIE_MAX_AGE}; domain=gif.test; SameSite=Lax; Secure`,
    ]);
  });

  it("도메인 설정이 빈 문자열이면 설정이 없는 것으로 본다", async () => {
    const cookie = await importCookieWithDomain("");

    expect(cookie.AUTH_COOKIE_DOMAIN).toBeUndefined();
  });

  it("removeAuthCookie 는 도메인 설정이 없으면 호스트 쿠키만 지운다", () => {
    const writes = captureCookieWrite();

    removeAuthCookie("access_token");

    expect(writes).toEqual(["access_token=; path=/; max-age=0"]);
  });

  it("removeAuthCookie 는 도메인 설정이 있으면 도메인 쿠키까지 지운다", async () => {
    const cookie = await importCookieWithDomain("gif.test");
    const writes = captureCookieWrite();

    cookie.removeAuthCookie("access_token");

    expect(writes).toEqual([
      "access_token=; path=/; max-age=0",
      "access_token=; path=/; max-age=0; domain=gif.test",
    ]);
  });
});

describe("getCookieValue", () => {
  it("이름이 다른 쿠키의 접미사와 헷갈리지 않는다", () => {
    setCookieValue("my_access_token", "wrong", { path: "/" });
    setCookieValue("access_token", "right", { path: "/" });

    expect(getCookieValue("access_token")).toBe("right");
  });
});
