"use client";

import { useLocale } from "next-intl";

import { useGetRankProjectDetails, type RankItem } from "@repo/lib";

import RankCard from "./RankCard";

interface RankBoardProps {
  items: RankItem[];
}

// 1위는 전체 폭 카드, 2·3위는 그 아래 두 칸. 각 카드에 팀원과 프로젝트 소개를 담는다.
// 크기는 가장 가까운 @container(RankView) 너비를 따른다.
export default function RankBoard({ items }: RankBoardProps) {
  const locale = useLocale();
  // 3위까지만 공개한다. 공동 순위가 있으면 3팀을 넘을 수 있다.
  const shown = items.filter((item) => item.rank <= 3);
  const projectIds = shown
    .map((item) => item.projectId)
    .filter((id): id is number => id != null);
  const details = useGetRankProjectDetails(projectIds, locale);
  const detailById = new Map(projectIds.map((id, i) => [id, details[i]]));

  const [first, ...rest] = shown;
  if (!first) return null;

  const renderCard = (item: RankItem, featured: boolean) => {
    const query = item.projectId ? detailById.get(item.projectId) : undefined;
    return (
      <RankCard
        key={item.teamName}
        item={item}
        detail={query?.data}
        isDetailLoading={!!query?.isPending}
        featured={featured}
      />
    );
  };

  return (
    <div className="flex flex-col gap-3 @2xl:gap-4">
      {renderCard(first, true)}
      {rest.length > 0 && (
        <div className="grid items-start gap-3 @2xl:grid-cols-2 @2xl:gap-4">
          {rest.map((item) => renderCard(item, false))}
        </div>
      )}
    </div>
  );
}
