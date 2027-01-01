interface RetrospectiveFillSummaryProps {
  children: string;
}

const TEXT_CLASS = "text-[14px] leading-[1.65] text-gray-500";

// 썸네일 없는 카드의 요약 — 기본은 3줄이고, 같은 줄의 썸네일 카드 때문에 남는 높이가 생기면 그만큼 더 보여 준다.
// 카드 높이는 보이지 않는 3줄짜리 글이 정하고, 실제 글은 그 위에 겹쳐 그려 높이에 영향을 주지 않는다.
export default function RetrospectiveFillSummary({
  children,
}: RetrospectiveFillSummaryProps) {
  return (
    <div className="relative flex-1">
      <p aria-hidden="true" className={`invisible line-clamp-3 ${TEXT_CLASS}`}>
        {children}
      </p>
      <div className="@container-size absolute inset-0 overflow-hidden">
        <div className="relative">
          <p className={TEXT_CLASS}>{children}</p>
          {/* 글(100%)이 보이는 높이(100cqh)보다 길 때만 마지막 줄을 흐린다 — 다 들어가면 높이가 0이 된다 */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-[calc(100cqh-36px)] h-[clamp(0px,calc((100%-100cqh-2px)*999),36px)] bg-white mask-t-from-0%"
          />
        </div>
      </div>
    </div>
  );
}
