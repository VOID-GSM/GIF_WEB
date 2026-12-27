"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { useGetFormList, formatDeadline } from "@/entities/form";
import { useGetMyProject } from "@/entities/project";

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
// 다음 마감 아래에 함께 보여줄 이후 마감 수
const UPCOMING_COUNT = 2;

// deadline은 시간 포함(YYYY-MM-DDTHH:mm:ss) 또는 날짜만(YYYY-MM-DD)의 KST 문자열이다.
// 타임존이 없으면 KST(+09:00)로 간주해 파싱한다 (isDeadlinePassed와 동일한 규칙).
function parseDeadline(deadline: string): Date {
  const hasTimezone = deadline.includes("Z") || /[+-]\d{2}:?\d{2}$/.test(deadline);
  const iso = deadline.includes("T") ? deadline : `${deadline}T23:59:59`;
  return new Date(hasTimezone ? iso : `${iso}+09:00`);
}

// 마감이 지났으면 마감 표시, 1시간 이내면 분/초, 하루 이내면 시간, 그 외엔 D-day를 보여준다.
// 마감이 지난 항목은 날짜가 바뀌면 nextForm 필터링에서 자연히 제외되므로 D+n은 표시하지 않는다.
function getDDayLabel(
  deadline: string,
  now: number,
  t: ReturnType<typeof useTranslations<"dashboard.deadline">>,
): string {
  const diffMs = parseDeadline(deadline).getTime() - now;

  if (diffMs <= 0) {
    return t("closed");
  }
  if (diffMs < HOUR_MS) {
    const minutes = Math.floor(diffMs / MINUTE_MS);
    const seconds = Math.floor((diffMs % MINUTE_MS) / 1000);
    return minutes > 0
      ? t("minutesLeft", { minutes, seconds })
      : t("secondsLeft", { seconds });
  }
  if (diffMs < DAY_MS) {
    const hours = Math.ceil(diffMs / HOUR_MS);
    return t("hoursLeft", { hours });
  }
  return `D-${Math.ceil(diffMs / DAY_MS)}`;
}

export default function DeadlineCountdownCard() {
  const t = useTranslations("dashboard.deadline");
  const { data: myProjects, isLoading: isProjectLoading } = useGetMyProject();
  const projectId = myProjects?.[0]?.id;
  const { data: forms, isLoading: isFormsLoading } = useGetFormList(projectId);

  const [now, setNow] = useState(() => Date.now());

  const loading = isProjectLoading || isFormsLoading;

  const todayStr = new Date(now).toLocaleDateString("sv-SE");
  // deadline이 문자열이 아닌 값(null 등)으로 오면 문자열 비교·localeCompare가 깨지므로 제외한다.
  const [nextForm, ...laterForms] = (forms ?? [])
    .filter(
      (form) => typeof form.deadline === "string" && form.deadline >= todayStr,
    )
    .sort((a, b) => a.deadline.localeCompare(b.deadline));
  const upcomingForms = laterForms.slice(0, UPCOMING_COUNT);

  const hasActiveCountdown = nextForm
    ? parseDeadline(nextForm.deadline).getTime() > now
    : false;
  // 하루 안으로 남으면 강조색을 주황으로 바꿔 급하다는 걸 알린다.
  const isUrgent =
    hasActiveCountdown &&
    parseDeadline(nextForm.deadline).getTime() - now < DAY_MS;

  useEffect(() => {
    // 카운트다운 중엔 1초마다, 아니면 날짜 변경(자정 롤오버) 감지용으로 1분마다만 갱신한다.
    const tickMs = hasActiveCountdown ? 1000 : MINUTE_MS;
    const timer = setInterval(() => setNow(Date.now()), tickMs);
    return () => clearInterval(timer);
  }, [hasActiveCountdown]);

  return (
    <section className="w-full rounded-[16px] border border-yellow-300 bg-yellow-50 p-5">
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-medium text-gray-500">{t("title")}</p>
        <Link
          href="/form"
          className="text-[12px] font-medium text-gray-500 transition-colors hover:text-gray-800"
        >
          {t("showAll")}
        </Link>
      </div>

      {loading ? (
        <div className="mt-3 flex flex-col gap-2" aria-busy="true">
          <div className="h-9 w-24 animate-pulse rounded bg-yellow-100" />
          <div className="h-3 w-2/3 animate-pulse rounded bg-yellow-100" />
        </div>
      ) : !nextForm ? (
        <p className="mt-3 text-[14px] text-gray-500">{t("empty")}</p>
      ) : (
        <>
          <p
            className={`mt-1 text-[34px] font-bold tracking-[-0.5px] tabular-nums ${
              isUrgent
                ? "text-orange-500"
                : "text-yellow-800 dark:text-yellow-400"
            }`}
          >
            {getDDayLabel(nextForm.deadline, now, t)}
          </p>
          <p className="truncate text-[15px] font-semibold text-gray-900">
            {nextForm.title}
          </p>
          <p className="mt-0.5 text-[12px] text-gray-500">
            {t("deadlineAt", { date: formatDeadline(nextForm.deadline) })}
          </p>

          {upcomingForms.length > 0 && (
            <div className="mt-4 border-t border-yellow-300 pt-3">
              <p className="text-[12px] font-medium text-gray-400">
                {t("upcoming")}
              </p>
              <ul className="mt-1.5 flex flex-col gap-1.5">
                {upcomingForms.map((form) => (
                  <li
                    key={form.id}
                    className="flex items-center justify-between gap-3 text-[13px]"
                  >
                    <span className="truncate text-gray-700">{form.title}</span>
                    <span className="shrink-0 font-semibold tabular-nums text-gray-500">
                      {getDDayLabel(form.deadline, now, t)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </section>
  );
}
