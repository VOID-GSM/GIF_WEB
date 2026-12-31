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

// 신고 한 건 = 위쪽 신고 내역(누가·왜) + 아래쪽 신고 대상 댓글(누구의·무슨 내용).
// 주의: 디자인 토큰의 gray-50 은 중간 회색(#939393)이라 연한 배경에는 gray-100 을 쓴다.
export default function ReportedCommentRow({
  comment,
  isPending,
  onHide,
  onUnhide,
  onDelete,
}: Props) {
  return (
    <li className="flex w-full flex-col gap-3 rounded-[12px] border border-gray-200 bg-white px-4 py-3.5">
      {/* 신고 내역 — 신고자 이름이 없으면(서버 배포 전) 사용자 id 만 보여준다 */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-red-300 bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-600">
            신고 {comment.reportCount}건
          </span>
          {comment.hidden && (
            <span className="rounded-full border border-gray-300 bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600">
              숨김 처리됨
            </span>
          )}
        </div>

        <ul className="flex flex-col gap-1.5">
          {comment.reports.map((report, index) => (
            <li
              key={`${report.reporterId}-${report.createdAt}-${index}`}
              className="flex flex-col gap-0.5"
            >
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px]">
                <span className="font-semibold text-gray-900">
                  {report.reporterName ? (
                    <>
                      {report.reporterName}{" "}
                      <span className="font-normal text-gray-500">
                        #{report.reporterId}
                      </span>
                    </>
                  ) : (
                    `신고자 #${report.reporterId}`
                  )}
                </span>
                <span className="font-medium text-red-600">
                  {COMMENT_REPORT_REASON_LABEL[report.reason] ?? report.reason}
                </span>
                <span className="text-[12px] text-gray-500">
                  {formatDate(report.createdAt)}
                </span>
              </div>
              {report.detail && (
                <p className="whitespace-pre-wrap break-words text-[13px] text-gray-700">
                  {report.detail}
                </p>
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* 신고 대상 댓글 */}
      <div className="flex flex-col gap-1.5 rounded-[10px] bg-gray-100 px-3 py-2.5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px]">
          <span className="font-medium text-gray-600">신고 대상</span>
          <span className="font-semibold text-gray-900">
            {comment.authorName}
          </span>
          <span className="text-gray-500">
            {formatDate(comment.createdAt)} 작성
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

      <div className="flex justify-end gap-2">
        {comment.hidden ? (
          <button
            type="button"
            onClick={onUnhide}
            disabled={isPending}
            className={`${ACTION_BUTTON_CLASS} border-gray-300 text-gray-700 hover:bg-gray-100`}
          >
            숨김 해제
          </button>
        ) : (
          <button
            type="button"
            onClick={onHide}
            disabled={isPending}
            className={`${ACTION_BUTTON_CLASS} border-gray-300 text-gray-700 hover:bg-gray-100`}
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
