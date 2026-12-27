import { afterEach, describe, expect, it, vi } from "vitest";

import { apiClient } from "../axios";
import { getAwardCandidateIntro } from "./api";

const mockGet = (responses: Record<string, unknown>) =>
  vi.spyOn(apiClient, "get").mockImplementation(async (url) => {
    const data = responses[url];
    if (data instanceof Error) throw data;
    return { data };
  });

afterEach(() => vi.restoreAllMocks());

describe("getAwardCandidateIntro", () => {
  it("AI 요약을 받으면 소개를 조회하지 않고 요약을 돌려준다", async () => {
    const get = mockGet({ "/api/project/3/summary": " 3D 인형뽑기 서비스 " });
    await expect(getAwardCandidateIntro(3)).resolves.toBe("3D 인형뽑기 서비스");
    expect(get).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["요약 생성에 실패하면", new Error("502")],
    ["요약이 비어 있으면", ""],
  ])("%s 프로젝트 소개를 돌려준다", async (_, summary) => {
    mockGet({
      "/api/project/3/summary": summary,
      "/api/project/3": { description: "팀이 쓴 소개" },
    });
    await expect(getAwardCandidateIntro(3)).resolves.toBe("팀이 쓴 소개");
  });

  it("요약과 소개가 모두 없으면 null", async () => {
    mockGet({
      "/api/project/3/summary": new Error("502"),
      "/api/project/3": { description: null },
    });
    await expect(getAwardCandidateIntro(3)).resolves.toBeNull();
  });
});
