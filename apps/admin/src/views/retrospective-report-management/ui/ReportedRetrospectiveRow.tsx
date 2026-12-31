import type { ReportedRetrospective } from "@/entities/retrospective-report";
import { ReportedItemCard } from "@/widgets/retrospective-report";

interface Props {
  retrospective: ReportedRetrospective;
  isPending: boolean;
  onHide: () => void;
  onUnhide: () => void;
  onDelete: () => void;
}

// 작성 일시는 시간대 없는 값이라 변환하지 않고, 학생 화면과 같이 날짜만 보여준다.
function formatCreatedDate(value: string | number[]) {
  if (!Array.isArray(value)) return value.slice(0, 10);
  const [year, month = 1, day = 1] = value;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export default function ReportedRetrospectiveRow({
  retrospective,
  ...actions
}: Props) {
  const { title, summary, authorId, authorName, createdAt, hidden } =
    retrospective;

  return (
    <ReportedItemCard
      reports={retrospective.reports}
      reportCount={retrospective.reportCount}
      hidden={hidden}
      {...actions}
    >
      <div className="flex flex-col gap-1.5 rounded-[10px] bg-gray-100 px-3 py-2.5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px]">
          <span className="font-medium text-gray-600">신고 대상</span>
          <span className="font-semibold text-gray-900">
            {authorName ?? `작성자 #${authorId}`}
          </span>
          <span className="text-gray-500">
            {formatCreatedDate(createdAt)} 작성
          </span>
        </div>
        <p
          className={`break-words text-[14px] font-semibold ${
            hidden ? "text-gray-500" : "text-gray-900"
          }`}
        >
          {title || "제목 없음"}
        </p>
        {summary && (
          <p
            className={`whitespace-pre-wrap break-words text-[13px] leading-relaxed ${
              hidden ? "text-gray-500" : "text-gray-700"
            }`}
          >
            {summary}
          </p>
        )}
      </div>
    </ReportedItemCard>
  );
}
