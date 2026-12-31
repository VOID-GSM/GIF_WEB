import type { ReactNode } from "react";

import {
  COMMENT_REPORT_REASON_LABEL,
  type RetrospectiveCommentReport,
} from "@/entities/retrospective-comment";

import { formatReportDate } from "../lib/formatReportDate";

interface Props {
  reports: RetrospectiveCommentReport[];
  reportCount: number;
  hidden: boolean;
  /** 신고 대상(댓글·글) 내용 */
  children: ReactNode;
  isPending: boolean;
  onHide: () => void;
  onUnhide: () => void;
  onDelete: () => void;
}

const ACTION_BUTTON_CLASS =
  "h-8 cursor-pointer rounded-[8px] border px-3 text-[12px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";

// 신고된 글·댓글 공용 카드 = 위쪽 신고 내역(누가·왜) + 아래쪽 신고 대상(누구의·무슨 내용) + 처리 버튼.
// 주의: 디자인 토큰의 gray-50 은 중간 회색(#939393)이라 연한 배경에는 gray-100 을 쓴다.
export default function ReportedItemCard({
  reports,
  reportCount,
  hidden,
  children,
  isPending,
  onHide,
  onUnhide,
  onDelete,
}: Props) {
  return (
    <li className="flex w-full flex-col gap-3 rounded-[12px] border border-gray-200 bg-white px-4 py-3.5">
      {/* 신고 내역 — 신고자를 찾을 수 없으면(탈퇴 등) 사용자 id 만 보여준다 */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-red-300 bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-600">
            신고 {reportCount}건
          </span>
          {hidden && (
            <span className="rounded-full border border-gray-300 bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600">
              숨김 처리됨
            </span>
          )}
        </div>

        <ul className="flex flex-col gap-1.5">
          {reports.map((report, index) => (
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
                  {formatReportDate(report.createdAt)}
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

      {/* 신고 대상 */}
      {children}

      <div className="flex justify-end gap-2">
        {hidden ? (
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
