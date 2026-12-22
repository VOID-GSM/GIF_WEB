// @vitest-environment node
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { getCurrentPath } from "./auth";
import { apiClient } from "./axios";
import { getCookieValue, removeCookieValue, setCookieValue } from "./cookie";
import { resolveNotificationTarget } from "./notification/lib";
import { clearPushSyncFlag } from "./push/lib";
import { server } from "./test/server";

// 같은 모듈이 서버 컴포넌트·proxy 에서도 import 된다.
// window 가 없는 환경에서 접근하다 터지지 않고 조용히 빠져나오는지 확인한다.
describe("서버 환경(window 없음) 안전성", () => {
  it("쿠키 함수는 아무 일도 하지 않고 null 을 돌려준다", () => {
    expect(getCookieValue("access_token")).toBeNull();
    expect(() => setCookieValue("a", "b")).not.toThrow();
    expect(() => removeCookieValue("a")).not.toThrow();
  });

  it("현재 경로는 null", () => {
    expect(getCurrentPath()).toBeNull();
  });

  it("푸시 동기화 플래그 정리는 에러 없이 끝난다", () => {
    expect(() => clearPushSyncFlag()).not.toThrow();
  });
});

describe("서버 환경에서의 API 호출·알림 이동", () => {
  // 서버 컴포넌트에서 apiClient 가 401 을 받아도 window 접근으로 터지지 않고 원래 에러를 전파해야 한다.
  it("401 응답에서 리다이렉트를 시도하지 않고 AxiosError 를 전파한다", async () => {
    server.use(
      http.get(`${process.env.NEXT_PUBLIC_API_URL}/me`, () =>
        new HttpResponse(null, { status: 401 }),
      ),
    );

    const error = await apiClient.get("/me").catch((e: unknown) => e);

    expect(error).toMatchObject({ isAxiosError: true, response: { status: 401 } });
  });

  it("절대 URL 알림은 같은 사이트인지 알 수 없으므로 외부 링크로 처리한다", () => {
    expect(resolveNotificationTarget("https://github.com/void")).toEqual({
      type: "external",
      href: "https://github.com/void",
    });
  });
});
