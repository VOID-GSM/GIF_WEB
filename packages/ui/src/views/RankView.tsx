"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { useGetRank, useGetScoreNotice } from "@repo/lib";

import GradeSelector from "../components/GradeSelector/GradeSelector";
import type { Grade } from "../components/GradeSelector/GradeSelector";
import AwardWinnerSection from "../components/Rank/AwardWinnerSection";
import RankBoard from "../components/Rank/RankBoard";
import RankSkeleton from "../components/Rank/RankSkeleton";

interface RankViewProps {
  grade?: Grade;
  onGradeChange?: (grade: Grade) => void;
}

export default function RankView({
  grade: propGrade,
  onGradeChange,
}: RankViewProps) {
  const [localGrade, setLocalGrade] = useState<Grade>(1);
  const grade = propGrade ?? localGrade;
  const setGrade = onGradeChange ?? setLocalGrade;
  const router = useRouter();
  const t = useTranslations("rank");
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

  return (
    <div className="min-h-screen w-full bg-background">
      <div className="flex w-full justify-center pt-10 md:pt-14">
        <GradeSelector grade={grade} onGradeChange={setGrade} />
      </div>

      <section className="mx-auto w-full max-w-6xl px-3 pt-16 pb-16 sm:px-6 sm:pt-20 md:px-12 md:pt-24 md:pb-24">
        {isPending ? (
          <RankSkeleton />
        ) : isError ? (
          <div className="flex min-h-[50vh] items-center justify-center">
            <p className="text-center text-gray-500">
              {t("error")}
            </p>
          </div>
        ) : data.length === 0 ? (
          <div className="flex min-h-[50vh] items-center justify-center">
            <p className="text-center text-gray-500">
              {t("empty")}
            </p>
          </div>
        ) : (
          <RankBoard items={data} tiedLabel={t("tied")} />
        )}

        {/* 인기상·워스트상은 MASTER가 공개한 상만 공지 응답에 들어온다. */}
        <AwardWinnerSection
          grade={grade}
          popular={notice?.popular}
          worst={notice?.worst}
        />
      </section>
    </div>
  );
}
