"use client";

import { useState } from "react";
import { AwardVoteView } from "@repo/ui";

import {
  useGetAwardCandidates,
  useGetMyAwardVote,
  useSaveAwardVote,
  type AwardGrade,
} from "@/entities/award";
import { useGetMyInfo } from "@/entities/mypage";

import { isTeacherVoter } from "./permissions";
import VoteTabNav from "./VoteTabNav";

// 선생님 투표 화면 — client /vote 와 같은 공통 UI를 쓴다. 선생님은 팀이 없어 비활성화되는 카드가 없다.
export default function VoteView() {
  const [grade, setGrade] = useState<AwardGrade>(1);
  const { data: myInfo } = useGetMyInfo();
  const status = useGetMyAwardVote();
  const candidates = useGetAwardCandidates(grade);
  const { mutateAsync: saveVote, isPending: isVoting } = useSaveAwardVote();

  // voterEnabled=false 는 선생님 투표가 꺼졌거나, VOID 계정·역할 없는 관리자라서다.
  const voterDisabledMessage =
    myInfo && !isTeacherVoter(myInfo)
      ? "VOID 계정이나 역할이 아직 없는 관리자는 투표할 수 없습니다."
      : "지금은 선생님 투표가 열려 있지 않습니다.";

  return (
    <AwardVoteView
      header={<VoteTabNav />}
      status={status.data}
      isStatusPending={status.isPending}
      isStatusError={status.isError}
      candidates={candidates.data}
      isCandidatesPending={candidates.isPending}
      isCandidatesError={candidates.isError}
      grade={grade}
      onGradeChange={setGrade}
      gradeSelectorSize="sm"
      onVote={saveVote}
      isVoting={isVoting}
      voterDisabledMessage={voterDisabledMessage}
    />
  );
}
