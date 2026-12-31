import {
  COMMENT_REPORT_REASON_LABEL,
  type ReportedRetrospectiveComment,
} from "@/entities/retrospective-comment";

interface Props {
  comment: ReportedRetrospectiveComment;
  isPending: boolean;
  onHide: () => void;
  onUnhide: () => void;
  onDelete: () => void;
}

const dateFormatter = new Intl.DateTimeFormat("ko-KR", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Seoul",
});

// 서버는 UTC 시각을 준다. 시간대 표시(Z, ±HH:mm)가 빠져 있어도 UTC로 읽어 KST로 바꾼다.
function formatDate(value: string) {
  const hasTimezone = /(Z|[+-]\d{2}:?\d{2})$/.test(value);
  const date = new Date(hasTimezone ? value : `${value}Z`);
  return Number.isNaN(date.getTime()) ? "" : dateFormatter.format(date);
}

const ACTION_BUTTON_CLASS =
  "h-8 cursor-pointer rounded-[8px] border px-3 text-[12px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";

export default function ReportedCommentRow({
  comment,
  isPending,
  onHide,
  onUnhide,
  onDelete,
}: Props) {
  return (
    <li
      className={`flex w-full flex-col gap-2.5 rounded-[12px] border px-4 py-3.5 ${
        comment.hidden
          ? "border-gray-200 bg-gray-50 dark:bg-gray-900"
          : "border-gray-200 bg-white"
      }`}
    >
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px]">
        <span className="font-medium text-gray-800">{comment.authorName}</span>
        <span className="text-gray-400">{formatDate(comment.createdAt)}</span>
        <span className="rounded-full border border-red-300 bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-600">
          신고 {comment.reportCount}건
        </span>
        {comment.hidden && (
          <span className="rounded-full border border-gray-300 bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600">
            숨김
          </span>
        )}
      </div>

      <p
        className={`whitespace-pre-wrap break-words text-[14px] leading-relaxed ${
          comment.hidden ? "text-gray-400" : "text-gray-800"
        }`}
      >
        {comment.content}
      </p>

      {/* 신고 내역 — 신고자 이름은 서버가 주지 않아 사유·내용·시각만 보여준다 */}
      {comment.reports.length > 0 && (
        <details className="group rounded-[10px] bg-gray-50 px-3 py-2 dark:bg-gray-800">
          <summary className="cursor-pointer text-[12px] font-medium text-gray-600 select-none">
            신고 내역 {comment.reports.length}건
          </summary>
          <ul className="mt-2 flex flex-col gap-2">
            {comment.reports.map((report, index) => (
              <li
                key={`${report.reporterId}-${report.createdAt}-${index}`}
                className="flex flex-col gap-0.5 border-t border-gray-200 pt-2 text-[12px] first:border-t-0 first:pt-0"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-gray-800">
                    {COMMENT_REPORT_REASON_LABEL[report.reason] ??
                      report.reason}
                  </span>
                  <span className="text-gray-400">
                    {formatDate(report.createdAt)}
                  </span>
                </div>
                {report.detail && (
                  <p className="whitespace-pre-wrap break-words text-gray-600">
                    {report.detail}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </details>
      )}

      <div className="flex justify-end gap-2">
        {comment.hidden ? (
          <button
            type="button"
            onClick={onUnhide}
            disabled={isPending}
            className={`${ACTION_BUTTON_CLASS} border-gray-300 text-gray-700 hover:bg-gray-50`}
          >
            숨김 해제
          </button>
        ) : (
          <button
            type="button"
            onClick={onHide}
            disabled={isPending}
            className={`${ACTION_BUTTON_CLASS} border-gray-300 text-gray-700 hover:bg-gray-50`}
          >
            숨기기
          </button>
        )}
        <button
          type="button"
          onClick={onDelete}
          disabled={isPending}
          className={`${ACTION_BUTTON_CLASS} border-red-300 text-red-500 hover:bg-red-50`}
        >
          삭제
        </button>
      </div>
    </li>
  );
}
