// @vitest-environment node
import { describe, expect, it } from "vitest";

import { getCurrentPath } from "./auth";
import { getCookieValue, removeCookieValue, setCookieValue } from "./cookie";
import { clearPushSyncFlag } from "./push/lib";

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
