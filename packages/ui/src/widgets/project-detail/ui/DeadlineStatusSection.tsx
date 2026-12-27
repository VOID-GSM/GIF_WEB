import { useTranslations } from "next-intl";

interface DeadlineSummary {
  total: number;
  met: number;
  notMet: number;
}

interface DeadlineStatusSectionProps {
  summary: DeadlineSummary;
}

interface StatCardProps {
  label: string;
  value: number;
  valueClassName: string;
}

// 테두리 카드 — 라벨 위 / 숫자 아래
function StatCard({ label, value, valueClassName }: StatCardProps) {
  return (
    <div className="flex flex-1 flex-col gap-1 rounded-[14px] border border-gray-200 bg-white px-4 py-3">
      <span className="text-[13px] font-medium text-gray-500">{label}</span>
      <span className={`text-[22px] font-bold tabular-nums tracking-tight ${valueClassName}`}>
        {value}
      </span>
    </div>
  );
}

// 마감 현황 — 전체 / 준수 / 미준수 (admin·client 공용)
export default function DeadlineStatusSection({
  summary,
}: DeadlineStatusSectionProps) {
  const t = useTranslations("projectDetail");
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-[15px] font-semibold text-gray-900">
        {t("deadlineStatus")}
      </h2>
      <div className="flex gap-2">
        <StatCard
          label={t("total")}
          value={summary.total}
          valueClassName="text-gray-900"
        />
        <StatCard
          label={t("met")}
          value={summary.met}
          valueClassName="text-success"
        />
        <StatCard
          label={t("notMet")}
          value={summary.notMet}
          valueClassName="text-orange-900"
        />
      </div>
    </section>
  );
}
