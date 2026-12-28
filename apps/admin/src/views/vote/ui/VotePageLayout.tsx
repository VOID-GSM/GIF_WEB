import type { ReactNode } from "react";

import VoteTabNav from "./VoteTabNav";

// 결과·설정 탭의 공통 틀. 탭을 옮겨도 위치가 흔들리지 않도록 투표 탭(AwardVoteView)과 폭·여백을 맞춘다.
export default function VotePageLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-background">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 md:px-12 md:py-14">
        <VoteTabNav />
        {children}
      </div>
    </div>
  );
}
