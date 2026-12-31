import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { apiClient } from "../axios";
import { useNoticeImages } from "./useNoticeImages";

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));

type Hook = ReturnType<typeof useNoticeImages>;
type Upload = { resolve: (url: string) => void; reject: (error: Error) => void };

let hook: Hook;
let root: Root;
// 파일 이름 → 그 업로드의 응답을 원하는 때에 돌려주는 함수
let uploads: Record<string, Upload>;

const png = (name: string) => new File(["x"], name, { type: "image/png" });

function Probe() {
  hook = useNoticeImages();
  return null;
}

beforeEach(async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  let count = 0;
  URL.createObjectURL = vi.fn(() => `blob:${++count}`);
  URL.revokeObjectURL = vi.fn();
  vi.spyOn(toast, "error").mockReturnValue("");

  uploads = {};
  vi.spyOn(apiClient, "post").mockImplementation((_url, body) => {
    const file = (body as FormData).get("file") as File;
    return new Promise((resolve, reject) => {
      uploads[file.name] = {
        resolve: (url) => resolve({ data: { url } }),
        reject,
      };
    });
  });

  root = createRoot(document.createElement("div"));
  await act(async () =>
    root.render(
      createElement(
        QueryClientProvider,
        { client: new QueryClient() },
        createElement(Probe),
      ),
    ),
  );
});

afterEach(async () => {
  await act(async () => root.unmount());
});

const settle = (run: () => void) =>
  act(async () => {
    run();
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

describe("useNoticeImages", () => {
  it("multipart 요청으로 이미지를 올린다", async () => {
    await settle(() => hook.addImages([png("a.png")]));
    expect(apiClient.post).toHaveBeenCalledWith(
      "/api/notice/image",
      expect.any(FormData),
      expect.objectContaining({ headers: { "Content-Type": null } }),
    );
  });

  it("고른 순서대로 한 장씩 올린다", async () => {
    await settle(() => hook.addImages([png("a.png"), png("b.png")]));
    expect(Object.keys(uploads)).toEqual(["a.png"]);

    await settle(() => uploads["a.png"].resolve("/a"));
    expect(Object.keys(uploads)).toEqual(["a.png", "b.png"]);
    expect(hook.isUploading).toBe(true);

    await settle(() => uploads["b.png"].resolve("/b"));
    expect(hook.isUploading).toBe(false);
    expect(hook.imageUrls).toEqual(["/a", "/b"]);
  });

  it("실패한 이미지는 안내하고 목록에서 뺀 뒤 다음 이미지를 올린다", async () => {
    await settle(() => hook.addImages([png("a.png"), png("b.png")]));
    await settle(() => uploads["a.png"].reject(new Error("500")));
    expect(toast.error).toHaveBeenCalledWith("uploadError");
    expect(hook.images.map(({ name }) => name)).toEqual(["b.png"]);

    await settle(() => uploads["b.png"].resolve("/b"));
    expect(hook.imageUrls).toEqual(["/b"]);
    expect(hook.isUploading).toBe(false);
  });

  it.each([
    ["끝나도", (upload: Upload) => upload.resolve("/a")],
    ["실패해도", (upload: Upload) => upload.reject(new Error("500"))],
  ])("올리는 중에 지운 이미지는 나중에 %s 무시한다", async (_, finish) => {
    await settle(() => hook.addImages([png("a.png")]));
    await settle(() => hook.removeImage(hook.images[0].previewUrl));
    await settle(() => finish(uploads["a.png"]));
    expect(hook.images).toEqual([]);
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("차례를 기다리는 동안 지운 이미지는 올리지 않는다", async () => {
    await settle(() => hook.addImages([png("a.png"), png("b.png")]));
    await settle(() => hook.removeImage(hook.images[1].previewUrl));
    await settle(() => uploads["a.png"].resolve("/a"));
    expect(Object.keys(uploads)).toEqual(["a.png"]);
    expect(hook.imageUrls).toEqual(["/a"]);
  });

  it("10장을 넘기면 앞의 10장만 첨부하고 안내한다", async () => {
    const files = Array.from({ length: 11 }, (_, i) => png(`${i}.png`));
    await settle(() => hook.addImages(files));
    expect(hook.images).toHaveLength(10);
    expect(toast.error).toHaveBeenCalledWith("error.count");
  });
});
