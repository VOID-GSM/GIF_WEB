import { describe, expect, it, vi } from "vitest";

import {
  getLinkHost,
  getLinkPath,
  isExternalSubmissionUrl,
  isValidUrl,
  normalizeUrl,
  resolveApiFileUrl,
} from "./url";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

describe("normalizeUrl", () => {
  it.each`
    input                       | expected
    ${"github.com/void"}        | ${"https://github.com/void"}
    ${"  github.com  "}         | ${"https://github.com"}
    ${"http://a.com"}           | ${"http://a.com"}
    ${"HTTPS://A.com"}          | ${"HTTPS://A.com"}
    ${""}                       | ${""}
    ${"   "}                    | ${""}
    ${"a.com/?next=https://b.com"} | ${"https://a.com/?next=https://b.com"}
  `("$input → $expected", ({ input, expected }) => {
    expect(normalizeUrl(input)).toBe(expected);
  });
});

describe("isValidUrl", () => {
  it.each(["github.com", "https://www.notion.so/page", "canva.com/design?x=1"])(
    "%s 는 유효한 주소",
    (url) => expect(isValidUrl(url)).toBe(true),
  );

  it.each(["", "https://", "localhost", "그냥 텍스트", "http://exa mple.com"])(
    "%s 는 유효하지 않은 주소",
    (url) => expect(isValidUrl(url)).toBe(false),
  );
});

describe("getLinkHost / getLinkPath: 링크 표시용 분리", () => {
  it.each`
    url                                   | host            | path
    ${"https://www.canva.com/design/1?a=1"} | ${"canva.com"}  | ${"/design/1?a=1"}
    ${"canva.com/"}                       | ${"canva.com"}  | ${""}
    ${"github.com/void"}                  | ${"github.com"} | ${"/void"}
    ${"blog.www.example.com"}             | ${"blog.www.example.com"} | ${""}
  `("$url → host: $host, path: $path", ({ url, host, path }) => {
    expect(getLinkHost(url)).toBe(host);
    expect(getLinkPath(url)).toBe(path);
  });

  it("해석할 수 없는 값은 host 에 원문, path 에 빈 문자열", () => {
    expect(getLinkHost("http://exa mple")).toBe("http://exa mple");
    expect(getLinkPath("http://exa mple")).toBe("");
  });
});

describe("isExternalSubmissionUrl: 업로드 파일과 외부 링크 구분", () => {
  it.each`
    url                                    | expected | reason
    ${`${API_URL}/files/form/a.png`}        | ${false} | ${"API 서버의 업로드 파일"}
    ${"https://github.com/void"}           | ${true}  | ${"외부 링크"}
    ${"http://github.com/void"}            | ${true}  | ${"http 외부 링크"}
    ${"https://api.gif.test.evil.com/x"}   | ${true}  | ${"API 주소로 시작하는 다른 도메인"}
    ${"javascript:alert(1)"}               | ${false} | ${"http(s) 가 아닌 스킴"}
    ${"/files/form/a.png"}                 | ${false} | ${"상대 경로"}
  `("$reason → $expected", ({ url, expected }) => {
    expect(isExternalSubmissionUrl(url)).toBe(expected);
  });

  it("API 주소 설정이 없으면 http(s) 절대 URL 은 모두 외부 링크로 본다", () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", undefined);
    expect(isExternalSubmissionUrl("https://anything.com/a.png")).toBe(true);
  });
});

describe("resolveApiFileUrl", () => {
  it.each`
    filePath                     | expected
    ${"/files/a.png"}            | ${`${API_URL}/files/a.png`}
    ${"files/a.png"}             | ${`${API_URL}/files/a.png`}
    ${"https://cdn.com/a.png"}   | ${"https://cdn.com/a.png"}
    ${"http://cdn.com/a.png"}    | ${"http://cdn.com/a.png"}
    ${"/go?to=https://a.com"}    | ${`${API_URL}/go?to=https://a.com`}
  `("$filePath → $expected", ({ filePath, expected }) => {
    expect(resolveApiFileUrl(filePath)).toBe(expected);
  });

  it("API 주소 설정이 없으면 상대 경로로 둔다", () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", undefined);
    expect(resolveApiFileUrl("files/a.png")).toBe("/files/a.png");
  });
});
