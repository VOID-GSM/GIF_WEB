"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";

import { useGetRank, useGetScoreNotice } from "@repo/lib";

import GradeSelector from "../components/GradeSelector/GradeSelector";
import type { Grade } from "../components/GradeSelector/GradeSelector";
import AwardWinnerSection from "../components/Rank/AwardWinnerSection";
import RankBoard from "../components/Rank/RankBoard";
import RankSkeleton from "../components/Rank/RankSkeleton";
import ThanksNote from "../components/Rank/ThanksNote";

interface RankViewProps {
  grade?: Grade;
  onGradeChange?: (grade: Grade) => void;
}

// 사이드바 너비에 따라 본문 폭이 달라지므로, 반응형은 화면이 아니라 이 컨테이너(@container) 너비 기준이다.
// @2xl에서 1~3위 카드가 커지고, @xl부터 인기상·워스트상을 두 칸으로 나란히 둔다.
export default function RankView({
  grade: propGrade,
  onGradeChange,
}: RankViewProps) {
  const [localGrade, setLocalGrade] = useState<Grade>(1);
  const grade = propGrade ?? localGrade;
  const setGrade = onGradeChange ?? setLocalGrade;
  const router = useRouter();
  const t = useTranslations("rank");
  const format = useFormatter();
  const { data: notice, isPending: isNoticePending } = useGetScoreNotice();
  const { data, isPending, isError } = useGetRank({ grade });

  useEffect(() => {
    if (notice && !notice.isPublished) {
      router.replace("/");
    }
  }, [notice, router]);

  if (isNoticePending || (notice && !notice.isPublished)) {
    return null;
  }

  const publishedAt = notice?.publishedAt
    ? format.dateTime(new Date(notice.publishedAt), {
        month: "long",
        day: "numeric",
      })
    : null;

  return (
    <div className="@container min-h-screen w-full bg-background">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6 md:gap-8 md:py-12">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-[22px] font-bold tracking-[-0.6px] text-gray-900 sm:text-[28px]">
              {t("title")}
            </h1>
            <p className="mt-1.5 text-sm text-gray-500">
              {publishedAt
                ? t("subtitleWithDate", { date: publishedAt })
                : t("subtitle")}
            </p>
          </div>
          <GradeSelector grade={grade} onGradeChange={setGrade} size="sm" />
        </header>

        <section className="min-w-0">
          {isPending ? (
            <RankSkeleton />
          ) : isError || data.length === 0 ? (
            <div className="flex min-h-60 items-center justify-center rounded-3xl border border-dashed border-gray-200 px-6 dark:border-gray-700">
              <p className="text-center text-sm text-gray-500">
                {isError ? t("error") : t("empty")}
              </p>
            </div>
          ) : (
            // 학년을 바꾸면 카드가 다시 나타나도록 학년마다 새로 그린다.
            <RankBoard key={grade} items={data} />
          )}
        </section>

        {/* 인기상·워스트상은 MASTER가 공개한 상만 공지 응답에 들어온다. */}
        <AwardWinnerSection
          grade={grade}
          popular={notice?.popular}
          worst={notice?.worst}
        />

        {/* 결과가 있을 때만 마무리 인사를 건넨다. */}
        {!isPending && !isError && data.length > 0 && <ThanksNote />}
      </div>
    </div>
  );
}
