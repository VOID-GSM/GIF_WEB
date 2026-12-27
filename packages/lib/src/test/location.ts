import { vi } from "vitest";

// jsdom 은 실제 페이지 이동(location.href = ...)을 지원하지 않는다.
// 이동 여부를 검증할 수 있도록 같은 모양의 가짜 location 으로 바꿔 끼운다. (unstubGlobals 로 테스트마다 복구)
export const stubLocation = (path: string, origin = window.location.origin) => {
  const url = new URL(path, origin);
  const location = {
    origin: url.origin,
    pathname: url.pathname,
    search: url.search,
    hash: url.hash,
    href: url.href,
    reload: vi.fn(),
  };
  vi.stubGlobal("location", location);
  return location;
};
