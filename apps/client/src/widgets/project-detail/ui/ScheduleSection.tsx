"use client";

import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import { Chevron, EventViewModal } from "@repo/ui";
import {
  resolveColor,
  useGetProjectSchedule,
  type CalendarEvent,
} from "@/entities/form-submissions";
import type { FormSummary } from "@/entities/form";

// 주 수가 다른 달에도 동일한 크기를 유지하기 위해 항상 6주(42칸)를 그린다.
const TOTAL_CELLS = 42;

interface ScheduleSectionProps {
  projectId: number;
  // 제출 여부·formId 를 얻기 위한 양식 목록
  forms?: FormSummary[];
}

function getDateStr(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

// 일정 — 팀이 제출한 양식들의 캘린더 답변을 모아서 보여준다.
// 선생님이 캘린더를 포함해 공지한 양식에 학생이 작성·제출한 일정이 그대로 표시되며,
// 이벤트를 클릭하면 내용을 확인할 수 있다.
export default function ScheduleSection({
  projectId,
  forms = [],
}: ScheduleSectionProps) {
  const t = useTranslations("project.schedule");
  const locale = useLocale();
  // 요일 머리글 — 현재 언어로 (일 월 화 … / 日 月 火 …). 2023-01-01 은 일요일.
  const weekdays = useMemo(() => {
    const format = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
    return Array.from({ length: 7 }, (_, i) =>
      format.format(new Date(2023, 0, 1 + i)),
    );
  }, [locale]);
  // 제출한 양식만 캘린더 답변을 가지므로 그 양식들만 조회한다.
  const submittedFormIds = forms.filter((f) => f.submitted).map((f) => f.id);
  const { events } = useGetProjectSchedule(projectId, submittedFormIds);

  const today = new Date();
  const todayStr = getDateStr(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );

  const [currentMonth, setCurrentMonth] = useState(
    new Date(today.getFullYear(), today.getMonth()),
  );
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [showHint, setShowHint] = useState(false);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = Array.from({ length: TOTAL_CELLS }, (_, i) => {
    const day = i - firstWeekday + 1;
    return day >= 1 && day <= daysInMonth ? day : null;
  });

  const goToMonth = (offset: number) =>
    setCurrentMonth(new Date(year, month + offset));

  return (
    <section className="flex w-full flex-col gap-3 xl:w-[320px] xl:shrink-0">
      <div className="flex items-center gap-1.5">
        <h2 className="text-[15px] font-semibold text-gray-900">
          {t("title")}
        </h2>
        <div className="relative flex items-center">
          <button
            type="button"
            aria-label={t("infoLabel")}
            onClick={() => setShowHint((prev) => !prev)}
            onBlur={() => setShowHint(false)}
            className="flex size-4 cursor-pointer items-center justify-center rounded-full border border-gray-300 text-[10px] font-semibold text-gray-400 transition-colors hover:border-gray-500 hover:text-gray-600"
          >
            ?
          </button>
          {showHint && (
            <span className="absolute top-full right-0 z-10 mt-2 w-[240px] rounded-[10px] border border-gray-200 bg-white px-3 py-2 text-[12px] leading-relaxed font-medium break-keep text-gray-600 shadow-lg xl:right-auto xl:left-0">
              {t("info")}
            </span>
          )}
        </div>
      </div>

      <div className="rounded-[16px] border border-gray-200 bg-white p-4">
        {/* 월 이동 */}
        <div className="mb-3 flex items-center justify-between">
          <span className="pl-1 text-[15px] font-semibold tracking-tight text-gray-900 tabular-nums">
            {t("yearMonth", { year, month: month + 1 })}
          </span>
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              aria-label={t("prevMonth")}
              className="flex size-8 cursor-pointer items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
              onClick={() => goToMonth(-1)}
            >
              <Chevron direction="left" className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={t("nextMonth")}
              className="flex size-8 cursor-pointer items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
              onClick={() => goToMonth(1)}
            >
              <Chevron direction="right" className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-y-1">
          {weekdays.map((day, i) => (
            <div
              key={`${day}-${i}`}
              className={`flex h-8 items-center justify-center text-[12px] font-medium ${
                i === 0 ? "text-red-500" : "text-gray-400"
              }`}
            >
              {day}
            </div>
          ))}

          {cells.map((date, i) => {
            if (date === null) {
              return <div key={i} className="h-9" />;
            }

            const dateStr = getDateStr(year, month, date);
            const isToday = dateStr === todayStr;
            const event = events.find(
              (e) => e.startDate <= dateStr && dateStr <= e.endDate,
            );

            const dayNumber = (
              <span
                className={`flex size-8 items-center justify-center rounded-full text-[13px] tabular-nums ${
                  isToday
                    ? "bg-yellow-400 font-bold text-gray-900"
                    : event
                      ? "font-semibold text-gray-900"
                      : "font-medium text-gray-700"
                }`}
              >
                {date}
              </span>
            );

            if (!event) {
              return (
                <div key={i} className="flex h-9 items-center justify-center">
                  {dayNumber}
                </div>
              );
            }

            const colorVar = resolveColor(event.color);
            const isStart = event.startDate === dateStr;
            const isEnd = event.endDate === dateStr;
            // 일정 기간을 옅은 색 띠로 잇는다 — 시작·끝은 둥글게, 주 경계도 끊어 보이게
            const weekday = i % 7;
            const roundLeft = isStart || weekday === 0;
            const roundRight = isEnd || weekday === 6;

            return (
              <button
                key={i}
                type="button"
                onClick={() => setSelectedEvent(event)}
                title={event.title}
                className="flex h-9 cursor-pointer items-center justify-center"
              >
                <span
                  className={`flex h-8 w-full items-center justify-center transition-opacity hover:opacity-80 ${
                    roundLeft ? "ml-0.5 rounded-l-full" : ""
                  } ${roundRight ? "mr-0.5 rounded-r-full" : ""}`}
                  style={{
                    backgroundColor: `color-mix(in srgb, ${colorVar} 22%, transparent)`,
                  }}
                >
                  {dayNumber}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {selectedEvent && (
        <EventViewModal
          event={selectedEvent}
          editable={false}
          onClose={() => setSelectedEvent(null)}
          onEdit={() => {}}
        />
      )}
    </section>
  );
}
