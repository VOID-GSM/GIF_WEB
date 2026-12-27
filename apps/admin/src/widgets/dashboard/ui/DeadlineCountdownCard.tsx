"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useGetFormList, formatDeadline } from "@/entities/form";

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
function getDDayLabel(deadline: string, now: number): string {
  const diffMs = parseDeadline(deadline).getTime() - now;

  if (diffMs <= 0) {
    return "마감";
  }
  if (diffMs < HOUR_MS) {
    const minutes = Math.floor(diffMs / MINUTE_MS);
    const seconds = Math.floor((diffMs % MINUTE_MS) / 1000);
    return minutes > 0 ? `${minutes}분 ${seconds}초 남음` : `${seconds}초 남음`;
  }
  if (diffMs < DAY_MS) {
    const hours = Math.ceil(diffMs / HOUR_MS);
    return `${hours}시간 남음`;
  }
  return `D-${Math.ceil(diffMs / DAY_MS)}`;
}

export default function DeadlineCountdownCard() {
  const { data: forms, isLoading: loading } = useGetFormList();

  const [now, setNow] = useState(() => Date.now());

  const todayStr = new Date(now).toLocaleDateString("sv-SE");
  // deadline이 문자열이 아닌 값(null 등)으로 오면 문자열 비교·localeCompare가 깨지므로 제외한다.
  // 미공지 양식은 학생이 아직 제출할 수 없고 일반 선생님 목록에도 보이지 않으므로 제외한다.
  const [nextForm, ...laterForms] = (forms ?? [])
    .filter(
      (form) =>
        form.announced &&
        typeof form.deadline === "string" &&
        form.deadline >= todayStr,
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
        <p className="text-[13px] font-medium text-gray-500">제출 마감까지</p>
        <Link
          href="/form"
          className="text-[12px] font-medium text-gray-500 transition-colors hover:text-gray-800"
        >
          전체 보기 ›
        </Link>
      </div>

      {loading ? (
        <div className="mt-3 flex flex-col gap-2" aria-busy="true">
          <div className="h-9 w-24 animate-pulse rounded bg-yellow-100" />
          <div className="h-3 w-2/3 animate-pulse rounded bg-yellow-100" />
        </div>
      ) : !nextForm ? (
        <p className="mt-3 text-[14px] text-gray-500">예정된 마감 양식이 없습니다.</p>
      ) : (
        <>
          <p
            className={`mt-1 text-[34px] font-bold tracking-[-0.5px] tabular-nums ${
              isUrgent
                ? "text-orange-500"
                : "text-yellow-800 dark:text-yellow-400"
            }`}
          >
            {getDDayLabel(nextForm.deadline, now)}
          </p>
          <Link
            href={`/form/submissions/${nextForm.id}`}
            className="block truncate text-[15px] font-semibold text-gray-900 underline-offset-2 hover:underline"
          >
            {nextForm.title}
          </Link>
          <p className="mt-0.5 text-[12px] text-gray-500">
            {formatDeadline(nextForm.deadline)} 마감 · 제출 현황 보기
          </p>

          {upcomingForms.length > 0 && (
            <div className="mt-4 border-t border-yellow-300 pt-3">
              <p className="text-[12px] font-medium text-gray-400">
                이후 마감
              </p>
              <ul className="mt-1.5 flex flex-col gap-1.5">
                {upcomingForms.map((form) => (
                  <li
                    key={form.id}
                    className="flex items-center justify-between gap-3 text-[13px]"
                  >
                    <Link
                      href={`/form/submissions/${form.id}`}
                      className="truncate text-gray-700 hover:underline"
                    >
                      {form.title}
                    </Link>
                    <span className="shrink-0 font-semibold tabular-nums text-gray-500">
                      {getDDayLabel(form.deadline, now)}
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
