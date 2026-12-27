const CARD =
  "animate-pulse rounded-3xl border border-gray-200 bg-white dark:border-gray-700";

// 1위 전체 폭 카드 + 2·3위 두 칸 자리를 비워 둔다.
export default function RankSkeleton() {
  return (
    <div className="flex flex-col gap-3 @2xl:gap-4" aria-hidden>
      <div className={`h-72 ${CARD}`} />
      <div className="grid gap-3 @2xl:grid-cols-2 @2xl:gap-4">
        <div className={`h-64 ${CARD}`} />
        <div className={`h-64 ${CARD}`} />
      </div>
    </div>
  );
}
