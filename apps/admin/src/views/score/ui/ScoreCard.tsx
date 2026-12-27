import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
}

// 심사 페이지의 흰 카드 한 장
export default function ScoreCard({ children, className = "" }: Props) {
  return (
    <section
      className={`rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 ${className}`}
    >
      {children}
    </section>
  );
}
