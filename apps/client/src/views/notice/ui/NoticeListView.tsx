"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { formatTimestamp } from "@/entities/form/lib/formatDeadline";
import { useNoticeViewer, useVisibleNotices } from "@/entities/notice";
import NoticeTargetBadges from "./NoticeTargetBadges";

export default function NoticeListView() {
  const t = useTranslations("notice.list");
  const router = useRouter();
  // 내 학년·팀이 대상인 공지만 보여준다 (서버는 전체 목록을 내려준다)
  // 학생회는 다른 학년·팀 대상 공지도 작성하므로 거르지 않은 전체 목록을 본다.
  const { data, isPending, isError } = useVisibleNotices({
    includeAllForCouncil: true,
  });

  // 학생회는 선생님과 같은 범위로 공지를 작성할 수 있다 (GIF_SERVER#321)
  // 학생회 여부는 목록 필터와 같은 출처(useNoticeViewer)에서 가져온다.
  const { viewer } = useNoticeViewer();
  const isStudentCouncil = viewer.isCouncil;

  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] md:min-h-dvh w-full items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-[600px]">
        {/* 헤더 */}
        <div className="flex items-end justify-between gap-3 border-b border-gray-200 pb-4">
          <div className="min-w-0">
            <h1 className="text-[19px] font-semibold tracking-[-0.3px] text-gray-900">
              {t("title")}
            </h1>
            <p className="mt-1 text-[13px] leading-relaxed text-gray-500">
              {t("description")}
            </p>
          </div>
          {isStudentCouncil && (
            <Link
              href="/notice/create"
              className="flex h-9 shrink-0 items-center rounded-[10px] bg-yellow-600 px-4 text-[13px] font-semibold text-gray-900 transition-all hover:bg-yellow-400 active:scale-[0.98]"
            >
              {t("create")}
            </Link>
          )}
        </div>

        {/* 목록 */}
        <div className="mt-5">
          {isPending ? (
            <p className="py-16 text-center text-[13px] font-medium text-gray-400">
              {t("loading")}
            </p>
          ) : isError ? (
            <p className="py-16 text-center text-[13px] font-medium text-red-500">
              {t("loadError")}
            </p>
          ) : !data || data.length === 0 ? (
            <p className="py-16 text-center text-[13px] font-medium text-gray-400">
              {t("empty")}
            </p>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {data.map((notice) => (
                <li key={notice.id}>
                  <button
                    type="button"
                    onClick={() => router.push(`/notice/${notice.id}`)}
                    className="group flex w-full flex-col gap-2 rounded-[12px] border border-gray-200 bg-white px-4 py-3.5 text-left transition-colors hover:border-yellow-600 hover:bg-yellow-50"
                  >
                    <div className="flex min-w-0 items-center justify-between gap-3">
                      <span className="truncate text-[14px] font-medium text-gray-800">
                        {notice.title}
                      </span>
                      <span className="shrink-0 text-[12px] text-gray-400">
                        {formatTimestamp(notice.createdAt)}
                      </span>
                    </div>
                    <NoticeTargetBadges
                      targetGrades={notice.targetGrades}
                      targetTeamNames={notice.targetTeamNames}
                      teacherOnly={notice.teacherOnly}
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
