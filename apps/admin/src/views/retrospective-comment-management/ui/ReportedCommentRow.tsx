import type { ReportedRetrospectiveComment } from "@/entities/retrospective-comment";
import { formatReportDate, ReportedItemCard } from "@/widgets/retrospective-report";

interface Props {
  comment: ReportedRetrospectiveComment;
  isPending: boolean;
  onHide: () => void;
  onUnhide: () => void;
  onDelete: () => void;
}

export default function ReportedCommentRow({ comment, ...actions }: Props) {
  return (
    <ReportedItemCard
      reports={comment.reports}
      reportCount={comment.reportCount}
      hidden={comment.hidden}
      {...actions}
    >
      <div className="flex flex-col gap-1.5 rounded-[10px] bg-gray-100 px-3 py-2.5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px]">
          <span className="font-medium text-gray-600">신고 대상</span>
          <span className="font-semibold text-gray-900">
            {comment.authorName}
          </span>
          <span className="text-gray-500">
            {formatReportDate(comment.createdAt)} 작성
          </span>
        </div>
        <p
          className={`whitespace-pre-wrap break-words text-[14px] leading-relaxed ${
            comment.hidden ? "text-gray-500" : "text-gray-900"
          }`}
        >
          {comment.content}
        </p>
      </div>
    </ReportedItemCard>
  );
}
