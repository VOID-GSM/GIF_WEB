import type { ReactNode } from "react";
import ScoreTabNav from "./ScoreTabNav";

interface Props {
  /** 탭마다 바뀌는 한 줄 설명 */
  description: string;
  /** 헤더 오른쪽(심사 기간 배지, 공지하기 등) */
  actions?: ReactNode;
  children: ReactNode;
}

// 심사 페이지 세 탭(순위 선정·득표 집계·투표 현황)이 함께 쓰는 틀.
export default function ScorePageLayout({
  description,
  actions,
  children,
}: Props) {
  return (
    <main className="min-h-dvh break-keep bg-background px-4 pt-8 pb-16 sm:px-6 sm:pt-12">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl dark:text-white">
              심사
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {description}
            </p>
          </div>
          {actions && (
            <div className="flex flex-wrap items-center gap-2">{actions}</div>
          )}
        </header>
        <ScoreTabNav />
        {children}
      </div>
    </main>
  );
}
