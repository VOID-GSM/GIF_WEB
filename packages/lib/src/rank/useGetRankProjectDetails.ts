"use client";

import { useQueries } from "@tanstack/react-query";

import { getRankProjectDetail } from "./api";
import type { RankProjectDetail, RankProjectDetailResponse } from "./types";

function toRankProjectDetail(
  response: RankProjectDetailResponse,
): RankProjectDetail {
  const members = response.members
    .filter((member): member is { name: string; role: string } => !!member.name)
    .map((member) => ({ name: member.name, isLeader: member.role === "LEADER" }))
    .sort((a, b) => Number(b.isLeader) - Number(a.isLeader));
  return { description: response.description ?? "", members };
}

// 등수 페이지 1~3위 팀의 소개·팀원. 프로젝트마다 따로 불러 먼저 온 팀부터 그린다.
export function useGetRankProjectDetails(projectIds: number[], lang: string) {
  return useQueries({
    queries: projectIds.map((projectId) => ({
      queryKey: ["rank", "project", projectId, lang],
      queryFn: async () =>
        toRankProjectDetail((await getRankProjectDetail(projectId, lang)).data),
      staleTime: 5 * 60 * 1000,
    })),
  });
}
