"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useGetFormList, formatDeadline } from "@/entities/form";

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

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
  const { data: forms, isLoading } = useGetFormList();

  const [now, setNow] = useState(() => Date.now());

  const todayStr = new Date(now).toLocaleDateString("sv-SE");
  // deadline이 문자열이 아닌 값(null 등)으로 오면 문자열 비교·localeCompare가 깨지므로 제외한다.
  // 미공지 양식은 학생이 아직 제출할 수 없고 일반 선생님 목록에도 보이지 않으므로 제외한다.
  const nextForm = (forms ?? [])
    .filter(
      (form) =>
        form.announced &&
        typeof form.deadline === "string" &&
        form.deadline >= todayStr,
    )
    .sort((a, b) => a.deadline.localeCompare(b.deadline))[0];

  const hasActiveCountdown = nextForm
    ? parseDeadline(nextForm.deadline).getTime() > now
    : false;

  useEffect(() => {
    // 카운트다운 중엔 1초마다, 아니면 날짜 변경(자정 롤오버) 감지용으로 1분마다만 갱신한다.
    const tickMs = hasActiveCountdown ? 1000 : MINUTE_MS;
    const timer = setInterval(() => setNow(Date.now()), tickMs);
    return () => clearInterval(timer);
  }, [hasActiveCountdown]);

  const content = (
    <>
      <span className="text-[13px] font-medium text-gray-500">
        제출 마감까지
      </span>

      {isLoading ? (
        <p className="mt-4 text-[14px] text-gray-500">불러오는 중...</p>
      ) : !nextForm ? (
        <p className="mt-4 text-[14px] text-gray-500">
          예정된 마감 양식이 없습니다.
        </p>
      ) : (
        <>
          <p className="mt-2 text-[36px] font-bold tracking-[-0.5px] text-yellow-600 dark:text-yellow-400">
            {getDDayLabel(nextForm.deadline, now)}
          </p>
          <p className="mt-1 text-[13px] text-gray-500">
            {nextForm.title} · {formatDeadline(nextForm.deadline)} 마감
          </p>
        </>
      )}
    </>
  );

  const cardClassName =
    "block w-full rounded-xl bg-yellow-100 p-6 shadow-[0_2px_6px_rgba(0,0,0,0.15)]";

  // 로딩 중이거나 예정된 양식이 없으면 이동할 곳이 없으므로 클릭할 수 없는 카드로 둔다.
  if (isLoading || !nextForm) {
    return <section className={cardClassName}>{content}</section>;
  }

  return (
    <Link
      href={`/form/submissions/${nextForm.id}`}
      className={`${cardClassName} cursor-pointer transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-600`}
    >
      {content}
    </Link>
  );
}
