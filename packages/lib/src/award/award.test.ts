import { describe, expect, it } from "vitest";

import { getApiErrorCode, getAwardVoteErrorCode } from "./errors";
import { trimSummaryPrefix } from "./summary";
import {
  getOtherVotedType,
  getVotedProjectId,
  type AwardVoteSelections,
} from "./types";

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
  const votes: AwardVoteSelections = {
    POPULAR: { "1": 12, "2": 34 },
    WORST: {},
  };

  it("상·학년에 고른 프로젝트 ID를 찾는다 (JSON 키는 문자열 학년)", () => {
    expect(getVotedProjectId(votes, "POPULAR", 1)).toBe(12);
    expect(getVotedProjectId(votes, "POPULAR", 2)).toBe(34);
  });

  it("안 고른 상·학년이나 현황이 없으면 undefined", () => {
    expect(getVotedProjectId(votes, "WORST", 1)).toBeUndefined();
    expect(getVotedProjectId(undefined, "POPULAR", 1)).toBeUndefined();
  });
});

describe("getOtherVotedType", () => {
  const votes: AwardVoteSelections = {
    POPULAR: { "1": 12 },
    WORST: { "1": 34 },
  };
  const status = { votes, enabledTypes: ["POPULAR", "WORST"] as const };
  const bothEnabled = { ...status, enabledTypes: [...status.enabledTypes] };

  it("다른 상으로 이미 고른 팀이면 그 상을 돌려준다", () => {
    expect(getOtherVotedType(bothEnabled, "WORST", 1, 12)).toBe("POPULAR");
    expect(getOtherVotedType(bothEnabled, "POPULAR", 1, 34)).toBe("WORST");
  });

  it("같은 상으로 고른 팀이나 안 고른 팀·학년은 undefined", () => {
    expect(getOtherVotedType(bothEnabled, "POPULAR", 1, 12)).toBeUndefined();
    expect(getOtherVotedType(bothEnabled, "WORST", 1, 56)).toBeUndefined();
    expect(getOtherVotedType(bothEnabled, "WORST", 2, 12)).toBeUndefined();
  });

  it("꺼진 상의 표는 막지 않는다", () => {
    expect(
      getOtherVotedType({ votes, enabledTypes: ["POPULAR"] }, "POPULAR", 1, 34),
    ).toBeUndefined();
  });
});

describe("trimSummaryPrefix", () => {
  it.each([
    [
      "프로젝트 'Postu'는 VCC 팀이 개발한 서비스",
      "Postu",
      "VCC 팀이 개발한 서비스",
    ],
    [
      '프로젝트 "CIPHER"는 카메라가 쓰레기를 인식',
      "CIPHER",
      "카메라가 쓰레기를 인식",
    ],
    ["프로젝트 Toolnet은 lua로 코딩하여", "Toolnet", "lua로 코딩하여"],
    [
      "'GsmPlaySports'는 팀 '승헌쓰'가 만든",
      "GsmPlaySports",
      "팀 '승헌쓰'가 만든",
    ],
    ["프로젝트 '하루 잇'은 일정 관리 앱", "하루잇", "일정 관리 앱"],
  ])("%s → 앞부분을 뗀다", (summary, name, expected) => {
    expect(trimSummaryPrefix(summary, name)).toBe(expected);
  });

  it("앞부분 꼴이 아니면 그대로 둔다", () => {
    expect(
      trimSummaryPrefix("학생들이 직접 물건을 사고파는 플랫폼", "GSM Market"),
    ).toBe("학생들이 직접 물건을 사고파는 플랫폼");
  });

  it("프로젝트명에 정규식 특수문자가 있어도 동작한다", () => {
    expect(trimSummaryPrefix("프로젝트 'A.A.'는 커피챗 플랫폼", "A.A.")).toBe(
      "커피챗 플랫폼",
    );
  });

  it("떼고 나면 남는 내용이 없으면 원문을 쓴다", () => {
    expect(trimSummaryPrefix("프로젝트 'X'는", "X")).toBe("프로젝트 'X'는");
  });
});
