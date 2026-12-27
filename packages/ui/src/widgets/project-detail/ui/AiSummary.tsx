import { useTranslations } from "next-intl";

interface AiSummaryProps {
  summary: string;
}

// AI 요약 카드 (admin·client 공용) — 요약 텍스트만 받아 표시하는 표현용 컴포넌트
export default function AiSummary({ summary }: AiSummaryProps) {
  const t = useTranslations("projectDetail");
  return (
    <section className="flex flex-col gap-2 rounded-[16px] border border-yellow-300 bg-yellow-50 px-5 py-4">
      <span className="flex items-center gap-1.5 text-[13px] font-semibold text-yellow-900 dark:text-yellow-300">
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className="h-3.5 w-3.5"
        >
          <path d="M12 2.5 13.9 9a1.5 1.5 0 0 0 1.1 1.1l6.5 1.9-6.5 1.9a1.5 1.5 0 0 0-1.1 1.1L12 21.5 10.1 15A1.5 1.5 0 0 0 9 13.9L2.5 12 9 10.1A1.5 1.5 0 0 0 10.1 9z" />
        </svg>
        {t("aiSummary")}
      </span>
      <p className="text-[15px] leading-[1.65] break-keep whitespace-pre-line text-gray-800">
        {summary}
      </p>
    </section>
  );
}
