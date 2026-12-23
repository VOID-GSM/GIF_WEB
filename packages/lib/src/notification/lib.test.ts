import { describe, expect, it } from "vitest";

import { resolveNotificationTarget } from "./lib";

describe("resolveNotificationTarget: 알림 클릭 시 이동 대상", () => {
  it.each`
    targetUrl                     | expected
    ${"/projects/12"}             | ${{ type: "internal", href: "/projects/12" }}
    ${"projects/12"}              | ${{ type: "internal", href: "/projects/12" }}
    ${"  /notice/3  "}            | ${{ type: "internal", href: "/notice/3" }}
    ${"https://gif.test/a?b=1#c"} | ${{ type: "internal", href: "/a?b=1#c" }}
    ${"https://github.com/void"}  | ${{ type: "external", href: "https://github.com/void" }}
    ${"http://github.com/void"}   | ${{ type: "external", href: "http://github.com/void" }}
  `("$targetUrl → $expected.type", ({ targetUrl, expected }) => {
    expect(resolveNotificationTarget(targetUrl)).toEqual(expected);
  });

  // 서버(또는 오염된 데이터)가 내려준 targetUrl 로 외부 사이트·스크립트가 실행되지 않아야 한다.
  describe("보안: 외부 도메인 위장·스크립트 스킴", () => {
    it.each([
      "//evil.com",
      "/\\evil.com",
      "\\\\evil.com",
      "///evil.com",
      "/\t/evil.com",
      "/\n/evil.com",
      "https://gif.test//evil.com",
    ])(
      "%s 는 같은 사이트 경로로 고정한다",
      (targetUrl) => {
        const result = resolveNotificationTarget(targetUrl);
        expect(result?.type).toBe("internal");
        // 브라우저가 실제로 이동할 주소가 같은 origin 인지까지 확인한다.
        expect(new URL(result!.href, window.location.origin).origin).toBe(
          window.location.origin,
        );
      },
    );

    it.each([
      "javascript:alert(1)",
      "JAVASCRIPT:alert(1)",
      "data:text/html,<script>alert(1)</script>",
      "vbscript:msgbox(1)",
    ])("%s 는 이동하지 않는다", (targetUrl) => {
      expect(resolveNotificationTarget(targetUrl)).toBeNull();
    });
  });

  it.each([null, undefined, "", "   "])("값이 없으면(%s) null", (targetUrl) => {
    expect(resolveNotificationTarget(targetUrl)).toBeNull();
  });
});
