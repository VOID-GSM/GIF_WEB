import { describe, expect, it } from "vitest";

import {
  buildSigninPath,
  clearAuthCookies,
  getCurrentPath,
  sanitizeReturnPath,
} from "./auth";
import { getCookieValue, setCookieValue } from "./cookie";
import { AUTH_COOKIE_KEYS } from "./cookie-keys";
import { stubLocation } from "./test/location";

describe("sanitizeReturnPath: 로그인 후 복귀 경로 (Open Redirect 방어)", () => {
  it.each`
    input                              | expected
    ${"/projects"}                     | ${"/projects"}
    ${"/projects/12?tab=member#team"}  | ${"/projects/12?tab=member#team"}
    ${"/"}                             | ${"/"}
    ${"/signin-guide"}                 | ${"/signin-guide"}
    ${"/a/../projects"}                | ${"/projects"}
  `("같은 사이트 경로 $input 은 허용한다 → $expected", ({ input, expected }) => {
    expect(sanitizeReturnPath(input)).toBe(expected);
  });

  // 공격자가 ?redirect= 에 넣어 외부 사이트로 보내려는 대표적인 우회 패턴들.
  it.each`
    attack                              | reason
    ${"https://evil.com"}               | ${"절대 URL"}
    ${"//evil.com"}                     | ${"프로토콜 상대 URL"}
    ${"/\\evil.com"}                    | ${"역슬래시를 / 로 해석하는 브라우저"}
    ${"/..//evil.com"}                  | ${"정규화 후 // 로 시작"}
    ${"/%2e%2e//evil.com"}              | ${"인코딩된 .. 로 정규화 우회"}
    ${"/\t/evil.com"}                   | ${"탭 문자 삽입 (브라우저가 제거)"}
    ${"/\n/evil.com"}                   | ${"개행 문자 삽입"}
    ${"/ /evil.com"}                    | ${"공백 삽입"}
    ${"javascript:alert(1)"}            | ${"스크립트 스킴"}
    ${"evil.com"}                       | ${"슬래시 없는 상대 경로"}
  `("$reason ($attack) 은 거부한다", ({ attack }) => {
    expect(sanitizeReturnPath(attack)).toBeNull();
  });

  // 로그인 흐름 페이지로 복귀시키면 로그인 → 다시 로그인 루프가 생긴다.
  it.each(["/signin", "/signin?redirect=/x", "/callback/google", "/signup/step2"])(
    "로그인 흐름 경로 %s 는 거부한다",
    (path) => {
      expect(sanitizeReturnPath(path)).toBeNull();
    },
  );

  it.each([null, undefined, ""])("값이 없으면(%s) null", (value) => {
    expect(sanitizeReturnPath(value)).toBeNull();
  });
});

describe("buildSigninPath", () => {
  it("안전한 경로는 redirect 쿼리로 인코딩해 붙인다", () => {
    expect(buildSigninPath("/projects/12?tab=a")).toBe(
      "/signin?redirect=%2Fprojects%2F12%3Ftab%3Da",
    );
  });

  it("위험한 경로는 버리고 로그인 페이지만 돌려준다", () => {
    expect(buildSigninPath("//evil.com")).toBe("/signin");
  });

  it("경로가 없으면 로그인 페이지만 돌려준다", () => {
    expect(buildSigninPath()).toBe("/signin");
  });
});

describe("getCurrentPath", () => {
  it("경로와 쿼리를 합쳐 돌려준다 (hash 제외)", () => {
    stubLocation("/projects/3?tab=files#top");
    expect(getCurrentPath()).toBe("/projects/3?tab=files");
  });
});

describe("clearAuthCookies", () => {
  it("AUTH_COOKIE_KEYS 의 모든 인증 쿠키를 지운다", () => {
    Object.values(AUTH_COOKIE_KEYS).forEach((key) =>
      setCookieValue(key, "value", { path: "/" }),
    );
    setCookieValue("unrelated", "keep", { path: "/" });

    clearAuthCookies();

    Object.values(AUTH_COOKIE_KEYS).forEach((key) =>
      expect(getCookieValue(key)).toBeNull(),
    );
    expect(getCookieValue("unrelated")).toBe("keep");
  });
});
