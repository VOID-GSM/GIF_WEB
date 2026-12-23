import { describe, expect, it } from "vitest";

import { getApiErrorCode, getAwardVoteErrorCode } from "./errors";
import { getVotedProjectId, type AwardVoteSelections } from "./types";

const axiosError = (data: unknown) => ({ response: { status: 400, data } });

describe("getApiErrorCode", () => {
  it("서버 응답 본문의 code 문자열을 꺼낸다", () => {
    expect(getApiErrorCode(axiosError({ code: "OWN_TEAM_VOTE" }))).toBe(
      "OWN_TEAM_VOTE",
    );
  });

  it.each([
    ["응답이 없는 네트워크 에러", new Error("Network Error")],
    ["본문이 없는 응답", { response: { status: 500 } }],
    ["code가 문자열이 아닌 응답", axiosError({ code: 403 })],
    ["null", null],
  ])("%s면 undefined", (_, error) => {
    expect(getApiErrorCode(error)).toBeUndefined();
  });
});

describe("getAwardVoteErrorCode", () => {
  it("투표 저장 에러 코드면 그대로 돌려준다", () => {
    expect(
      getAwardVoteErrorCode(axiosError({ code: "OUT_OF_VOTING_PERIOD" })),
    ).toBe("OUT_OF_VOTING_PERIOD");
  });

  it("투표와 무관한 코드(프로필 미입력 등)는 undefined", () => {
    expect(
      getAwardVoteErrorCode(axiosError({ code: "PROFILE_REQUIRED" })),
    ).toBeUndefined();
  });
});

describe("getVotedProjectId", () => {
  const votes: AwardVoteSelections = { POPULAR: { "1": 12, "2": 34 }, WORST: {} };

  it("상·학년에 고른 프로젝트 ID를 찾는다 (JSON 키는 문자열 학년)", () => {
    expect(getVotedProjectId(votes, "POPULAR", 1)).toBe(12);
    expect(getVotedProjectId(votes, "POPULAR", 2)).toBe(34);
  });

  it("안 고른 상·학년이나 현황이 없으면 undefined", () => {
    expect(getVotedProjectId(votes, "WORST", 1)).toBeUndefined();
    expect(getVotedProjectId(undefined, "POPULAR", 1)).toBeUndefined();
  });
});
