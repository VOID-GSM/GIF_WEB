"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

import {
  formatDeadlineDate,
  formatDeadlineTime,
  formatTimestamp,
} from "@/entities/form";
import {
  SubmissionAnswer,
  useGetFormDetail,
  useGetFormSubmissions,
  useUpdateDeadlineCompliance,
} from "@/entities/form-submissions";
import { useGetCurrentUser } from "@/entities/user";

import ComplianceConfirmModal from "./ComplianceConfirmModal";

// 컬럼: 팀명 / 제출자 / 제출 일시 / 마감 준수 / 변경
const SUBMISSION_TABLE_GRID =
  "grid grid-cols-[1fr_100px_150px_96px_112px] gap-4 items-center min-w-[620px]";

type Props = { formId: number };

// 학생회 전용 — 양식별 전체 팀 제출 목록과 마감 준수 여부 변경
export default function FormSubmissionsView({ formId }: Props) {
  const t = useTranslations("form.councilSubmissions");
  const router = useRouter();
  const [expandedSubmitId, setExpandedSubmitId] = useState<number | null>(
    null,
  );

  // 변경 확인 모달 대상 — null 이면 모달을 닫는다
  const [pendingChange, setPendingChange] = useState<{
    submitId: number;
    teamName: string;
    nextComplied: boolean;
  } | null>(null);

  const { data: me, isLoading: meLoading } = useGetCurrentUser();
  const isStudentCouncil = me?.studentCouncil === true;
  const myProjectId = me?.projectId ?? null;

  const { data: form } = useGetFormDetail(formId);
  const {
    data: submissions,
    isLoading: submissionsLoading,
    isError,
    error,
  } = useGetFormSubmissions(formId, { enabled: isStudentCouncil });
  const { mutate: updateCompliance, isPending, variables } =
    useUpdateDeadlineCompliance(formId);

  // /api/users/me 는 학생회지만 토큰에 학생회 claim 이 없으면(서버 배포 전 로그인) 403 이 난다.
  // 다시 시도해도 계속 실패하므로 재로그인을 안내한다.
  const isForbidden =
    error instanceof Error && error.message.includes("403");

  const sorted = [...(submissions ?? [])].sort((a, b) =>
    a.teamName.localeCompare(b.teamName),
  );
  const deadlineTime = form ? formatDeadlineTime(form.deadline) : "";

  const renderMessage = (message: string) => (
    <p className="py-20 text-center text-gray-500">{message}</p>
  );

  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] md:min-h-dvh flex-col items-center bg-background px-4 pt-1 sm:pt-11 md:pt-[100px]">
      <div className="flex w-full max-w-[848px] flex-col gap-5 px-2 py-6 sm:px-6">
        <button
          type="button"
          // 진입 경로가 양식 목록뿐이고, 새 탭으로 열면 이전 기록이 없어 back()이 동작하지 않는다
          onClick={() => router.push("/form")}
          className="w-fit cursor-pointer text-base font-semibold text-gray-700 hover:text-gray-900"
        >
          {t("back")}
        </button>

        {form && (
          <div className="flex flex-col gap-1">
            <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">
              {form.title}
            </h1>
            <span className="text-sm text-gray-500">
              {t("deadline", { date: formatDeadlineDate(form.deadline) })}
              {deadlineTime && ` ${deadlineTime}`}
            </span>
          </div>
        )}

        {meLoading || (isStudentCouncil && submissionsLoading) ? (
          renderMessage(t("loading"))
        ) : !isStudentCouncil ? (
          renderMessage(t("forbidden"))
        ) : isForbidden ? (
          renderMessage(t("reloginRequired"))
        ) : isError ? (
          renderMessage(t("loadError"))
        ) : sorted.length === 0 ? (
          renderMessage(t("empty"))
        ) : (
          <div className="overflow-x-auto rounded-xl bg-white shadow [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div
              className={`${SUBMISSION_TABLE_GRID} border-b border-orange-400 bg-orange-50 px-4 py-2.5`}
            >
              <span className="text-sm font-semibold text-gray-700">{t("team")}</span>
              <span className="text-sm font-semibold text-gray-700">{t("submitter")}</span>
              <span className="text-sm font-semibold text-gray-700">{t("submittedAt")}</span>
              <span className="text-sm font-semibold text-gray-700">{t("compliance")}</span>
              <span className="text-sm font-semibold text-gray-700">{t("change")}</span>
            </div>

            {sorted.map((submission) => {
              const isOwnTeam = submission.projectId === myProjectId;
              const isExpanded = expandedSubmitId === submission.submitId;
              const isChanging =
                isPending && variables?.submitId === submission.submitId;

              return (
                <div key={submission.submitId} className="border-b border-gray-100">
                  <div
                    className={`${SUBMISSION_TABLE_GRID} px-4 py-4 transition-colors hover:bg-yellow-50`}
                  >
                    {/* 답변 펼치기는 팀명 버튼에서만 처리한다 — 행 전체를 버튼으로 만들면
                        안쪽 변경 버튼과 인터랙티브 요소가 중첩되고 키보드 입력이 가로채진다 */}
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      aria-controls={`submission-answers-${submission.submitId}`}
                      onClick={() =>
                        setExpandedSubmitId(
                          isExpanded ? null : submission.submitId,
                        )
                      }
                      className="flex min-w-0 cursor-pointer items-center gap-2 text-left text-base font-medium text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-600/50"
                    >
                      <span
                        aria-hidden
                        className={`shrink-0 text-xs text-gray-400 transition-transform ${
                          isExpanded ? "rotate-90" : ""
                        }`}
                      >
                        ▶
                      </span>
                      <span className="truncate">{submission.teamName}</span>
                      {isOwnTeam && (
                        <span className="shrink-0 text-xs font-medium text-orange-500">
                          {t("ownTeam")}
                        </span>
                      )}
                    </button>
                    <span className="min-w-0 truncate text-sm text-gray-700">
                      {submission.submittedByName ?? "—"}
                    </span>
                    <span className="text-sm text-gray-700">
                      {formatTimestamp(submission.submittedAt)}
                    </span>
                    <div className="flex justify-start">
                      <span
                        className={`inline-flex w-16 items-center justify-center rounded-lg border py-1 text-sm ${
                          submission.deadlineComplied
                            ? "border-yellow-600 bg-yellow-50 text-gray-900"
                            : "border-gray-200 bg-gray-100 text-gray-500"
                        }`}
                      >
                        {submission.deadlineComplied ? t("met") : t("notMet")}
                      </span>
                    </div>
                    <div className="flex justify-start">
                      {/* 자기 팀 제출은 서버가 변경을 막으므로(403) 버튼을 비활성화한다 */}
                      <button
                        type="button"
                        disabled={isOwnTeam || isChanging}
                        title={isOwnTeam ? t("ownTeamLocked") : undefined}
                        onClick={() =>
                          setPendingChange({
                            submitId: submission.submitId,
                            teamName: submission.teamName,
                            nextComplied: !submission.deadlineComplied,
                          })
                        }
                        className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-gray-300 px-2 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isChanging
                          ? t("changing")
                          : submission.deadlineComplied
                            ? t("toNotMet")
                            : t("toMet")}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div
                      id={`submission-answers-${submission.submitId}`}
                      className="flex flex-col gap-4 bg-gray-50 px-4 py-4 sm:px-6"
                    >
                      {submission.answers.length === 0 ? (
                        <span className="text-sm text-gray-400">
                          {t("noAnswers")}
                        </span>
                      ) : (
                        submission.answers.map((answer) => (
                          <div key={answer.fieldId} className="flex flex-col gap-1.5">
                            <span className="text-sm font-semibold text-gray-900">
                              {answer.fieldTitle}
                            </span>
                            <SubmissionAnswer answer={answer} />
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {pendingChange && (
        <ComplianceConfirmModal
          teamName={pendingChange.teamName}
          nextComplied={pendingChange.nextComplied}
          isPending={isPending}
          onClose={() => setPendingChange(null)}
          onConfirm={() =>
            updateCompliance(
              {
                submitId: pendingChange.submitId,
                deadlineComplied: pendingChange.nextComplied,
              },
              { onSettled: () => setPendingChange(null) },
            )
          }
        />
      )}
    </div>
  );
}
