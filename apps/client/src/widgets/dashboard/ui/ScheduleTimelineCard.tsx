import { useTranslations } from "next-intl";
interface ScheduleStep {
  id: string;
  date: string;
  /** 상태 계산용 ISO 날짜 (하루짜리 일정이면 endDate와 동일). */
  startDate: string;
  endDate: string;
  /** intro.about.schedule.* 번역 키 */
  label: string;
  /** intro.about.* 번역 키. 집중 기간처럼 안내 문구가 필요한 항목에만 채운다. 강조 중일 때만 노출된다. */
  description?: string;
}

const SCHEDULE_STEPS: ScheduleStep[] = [
  {
    id: "1",
    date: "5.27 - 6.13",
    startDate: "2026-05-27",
    endDate: "2026-06-13",
    label: "teamBuilding",
  },
  {
    id: "2",
    date: "7.06 - 7.10",
    startDate: "2026-07-06",
    endDate: "2026-07-10",
    label: "focus1",
    description: "focusNote",
  },
  {
    id: "3",
    date: "7.15",
    startDate: "2026-07-15",
    endDate: "2026-07-15",
    label: "midterm",
  },
  {
    id: "4",
    date: "12.21 - 12.24",
    startDate: "2026-12-21",
    endDate: "2026-12-24",
    label: "focus2",
    description: "focusNote",
  },
  {
    id: "5",
    date: "12.24",
    startDate: "2026-12-24",
    endDate: "2026-12-24",
    label: "final",
  },
  {
    id: "6",
    date: "12.28 - 12.29",
    startDate: "2026-12-28",
    endDate: "2026-12-29",
    label: "exhibition",
  },
];

type StepStatus = "done" | "now" | "next" | "later";

const DAY_MS = 24 * 60 * 60 * 1000;

// YYYY-MM-DD 두 날짜 사이의 일 수 (시간대 영향을 받지 않도록 UTC 자정끼리 비교한다)
function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);
}

function getStatuses(todayStr: string): StepStatus[] {
  const nextIndex = SCHEDULE_STEPS.findIndex((step) => step.startDate > todayStr);
  return SCHEDULE_STEPS.map((step, index) => {
    if (step.endDate < todayStr) return "done";
    if (step.startDate <= todayStr) return "now";
    return index === nextIndex ? "next" : "later";
  });
}

export default function ScheduleTimelineCard() {
  const todayStr = new Date().toLocaleDateString("sv-SE");
  const t = useTranslations("intro.about");
  const tSchedule = useTranslations("dashboard.schedule");
  const statuses = getStatuses(todayStr);
  const doneCount = statuses.filter((status) => status === "done").length;

  return (
    <section className="w-full rounded-[16px] border border-gray-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[15px] font-bold text-gray-900">
          {/* 번역문의 <hl> 강조 표시는 카드에서는 쓰지 않고 글자만 남긴다 */}
          {t.rich("scheduleTitle", { hl: (chunks) => chunks })}
        </h2>
        <span className="shrink-0 text-[12px] font-semibold tabular-nums text-gray-400">
          {doneCount}/{SCHEDULE_STEPS.length}
        </span>
      </div>
      <p className="mt-1 text-[12px] leading-relaxed break-keep text-gray-400">
        {t("scheduleDesc")}
      </p>

      {/* 진행률 */}
      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-yellow-600"
          style={{ width: `${(doneCount / SCHEDULE_STEPS.length) * 100}%` }}
        />
      </div>

      <ol className="mt-4 flex flex-col">
        {SCHEDULE_STEPS.map((step, idx) => {
          const status = statuses[idx];
          const isLast = idx === SCHEDULE_STEPS.length - 1;
          const daysLeft =
            status === "next" ? daysBetween(todayStr, step.startDate) : 0;

          return (
            <li key={step.id} className="relative flex gap-3 pb-4 last:pb-0">
              {status === "now" && (
                <span className="absolute -inset-x-2 -inset-y-1.5 rounded-[10px] bg-yellow-50" />
              )}
              {!isLast && (
                <span
                  className={`absolute top-4 left-[7px] z-10 h-full w-px ${
                    status === "done" ? "bg-yellow-600" : "bg-gray-200"
                  }`}
                />
              )}

              {/* 상태 점: 완료는 체크, 진행 중은 채운 점, 예정은 빈 점 */}
              <span
                className={`relative z-10 mt-0.5 flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-full ${
                  status === "done"
                    ? "bg-yellow-600 text-white"
                    : status === "now"
                      ? "bg-yellow-600 ring-4 ring-yellow-600/25"
                      : "border-2 border-gray-300 bg-white"
                }`}
              >
                {status === "done" && (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={3.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="h-2.5 w-2.5"
                  >
                    <path d="m5 12 5 5 9-10" />
                  </svg>
                )}
              </span>

              <div className="relative z-10 flex min-w-0 flex-1 flex-col gap-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`truncate text-[14px] ${
                      status === "now"
                        ? "font-semibold text-gray-900"
                        : status === "done"
                          ? "font-medium text-gray-400"
                          : "font-medium text-gray-700"
                    }`}
                  >
                    {t(`schedule.${step.label}`)}
                  </span>
                  {status === "now" && (
                    <span className="shrink-0 rounded-full bg-yellow-400 px-2 py-0.5 text-[11px] font-bold text-gray-900">
                      {tSchedule("now")}
                    </span>
                  )}
                  {status === "next" && (
                    <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-bold tabular-nums text-gray-600">
                      D-{daysLeft}
                    </span>
                  )}
                </div>
                <span className="text-[12px] tabular-nums text-gray-400">
                  {step.date}
                </span>
                {status === "now" && step.description && (
                  <span className="text-[12px] text-gray-500">
                    {t(step.description)}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
