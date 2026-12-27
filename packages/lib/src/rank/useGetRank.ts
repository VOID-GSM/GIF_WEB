"use client";

import { useQuery } from "@tanstack/react-query";

import { apiClient } from "../axios";
import { getRank } from "./api";
import type { GetRankParams, RankItem, RankProjectResponse } from "./types";

export function useGetRank({ grade }: GetRankParams) {
  return useQuery<RankItem[]>({
    queryKey: ["rank", grade],
    queryFn: async () => {
      const [ranked, projects] = await Promise.all([
        getRank(grade).then((r) => r.data),
        apiClient
          .get<RankProjectResponse[]>("/api/project/filter", { params: { grade } })
          .then((r) => r.data)
          .catch(() => []),
      ]);
      const projectById = new Map(projects.map((project) => [project.id, project]));
      const projectByTeamName = new Map(projects.map((project) => [project.teamName, project]));
      // 공동 순위 여부는 잘라내기 전 전체 목록 기준으로 센다(5위 공동이 잘려도 공동으로 보이도록).
      const countByRank = new Map<number, number>();
      for (const item of ranked) countByRank.set(item.rank, (countByRank.get(item.rank) ?? 0) + 1);
      return [...ranked]
        .sort((a, b) => a.rank - b.rank)
        .slice(0, 5)
        .map((item) => {
          const project =
            (item.projectId ? projectById.get(item.projectId) : null) ??
            projectByTeamName.get(item.teamName);
          return {
            projectId: item.projectId ?? project?.id,
            rank: item.rank,
            name: item.name ?? project?.name ?? item.teamName,
            teamName: item.teamName,
            isTied: (countByRank.get(item.rank) ?? 0) > 1,
            logo:
              item.logo ??
              item.projectLogo ??
              item.teamLogo ??
              item.thumbnailUrl ??
              project?.logo ??
              null,
          };
        });
    },
  });
}
