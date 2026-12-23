"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { AwardVoteView } from "@repo/ui";

import { useAuthSession } from "@/entities/auth";
import {
  useGetAwardCandidates,
  useGetMyAwardVote,
  useSaveAwardVote,
  type AwardGrade,
} from "@/entities/award";
import { buildSigninPath } from "@/shared/utils";

const VOTE_PATH = "/vote";

// 학생·외부 사용자 투표 화면. 선생님은 admin /vote 에서 같은 공통 UI로 투표한다.
export default function VoteView() {
  const t = useTranslations("vote");
  const { isGuest } = useAuthSession();
  const [grade, setGrade] = useState<AwardGrade>(1);

  // 후보·내 투표 API는 로그인이 필요해 비로그인이면 부르지 않는다.
  const status = useGetMyAwardVote({ enabled: !isGuest });
  const candidates = useGetAwardCandidates(grade, { enabled: !isGuest });
  const { mutateAsync: saveVote, isPending: isVoting } = useSaveAwardVote();

  return (
    <AwardVoteView
      fallback={
        isGuest ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4">
            <p className="text-center break-keep text-gray-600">
              {t("guest.message")}
            </p>
            <Link
              href={buildSigninPath(VOTE_PATH)}
              className="rounded-[10px] bg-yellow-600 px-5 py-2.5 text-sm font-semibold text-gray-900 transition-opacity hover:opacity-90"
            >
              {t("guest.signin")}
            </Link>
          </div>
        ) : undefined
      }
      status={status.data}
      isStatusPending={status.isPending}
      isStatusError={status.isError}
      candidates={candidates.data}
      isCandidatesPending={candidates.isPending}
      isCandidatesError={candidates.isError}
      grade={grade}
      onGradeChange={setGrade}
      onVote={saveVote}
      isVoting={isVoting}
    />
  );
}
