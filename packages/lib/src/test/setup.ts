import { afterAll, afterEach, beforeAll } from "vitest";

import { server } from "./server";

// 핸들러가 없는 요청은 실수로 실제 네트워크에 나가지 않도록 실패시킨다.
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => {
  server.resetHandlers();
  // 테스트끼리 쿠키·세션 스토리지가 새지 않게 비운다. (node 환경 파일에는 DOM 이 없다)
  if (typeof document === "undefined") return;
  document.cookie.split(";").forEach((cookie) => {
    const name = cookie.split("=")[0]?.trim();
    if (name) document.cookie = `${name}=; path=/; max-age=0`;
  });
  sessionStorage.clear();
});
afterAll(() => server.close());
