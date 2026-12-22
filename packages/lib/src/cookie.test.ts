import { describe, expect, it, vi } from "vitest";

import { getCookieValue, setCookieValue } from "./cookie";

describe("setCookieValue: 쿠키 속성 직렬화", () => {
  // document.cookie 는 읽을 때 속성(path, max-age 등)을 돌려주지 않아, 실제로 쓰인 문자열을 확인한다.
  const captureCookieWrite = () => {
    const writes: string[] = [];
    vi.spyOn(document, "cookie", "set").mockImplementation((value) => {
      writes.push(value);
    });
    return writes;
  };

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
});

describe("getCookieValue", () => {
  it("이름이 다른 쿠키의 접미사와 헷갈리지 않는다", () => {
    setCookieValue("my_access_token", "wrong", { path: "/" });
    setCookieValue("access_token", "right", { path: "/" });

    expect(getCookieValue("access_token")).toBe("right");
  });
});
