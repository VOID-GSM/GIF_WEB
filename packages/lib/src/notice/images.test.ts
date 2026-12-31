import { describe, expect, it } from "vitest";

import { getNoticeImageError } from "./images";

const MB = 1024 * 1024;

describe("getNoticeImageError", () => {
  it.each(["a.png", "a.jpg", "a.JPEG", "a.gif", "my.photo.WebP"])(
    "%s 는 첨부할 수 있다",
    (name) => {
      expect(getNoticeImageError({ name, size: 1 })).toBeNull();
    },
  );

  it.each(["a.svg", "a.pdf", "a.heic", "png", "a."])(
    "%s 는 허용되지 않은 형식이다",
    (name) => {
      expect(getNoticeImageError({ name, size: 1 })).toBe("type");
    },
  );

  it("빈 파일은 거절한다", () => {
    expect(getNoticeImageError({ name: "a.png", size: 0 })).toBe("empty");
  });

  it("10MB까지만 허용한다", () => {
    expect(getNoticeImageError({ name: "a.png", size: 10 * MB })).toBeNull();
    expect(getNoticeImageError({ name: "a.png", size: 10 * MB + 1 })).toBe(
      "size",
    );
  });
});
