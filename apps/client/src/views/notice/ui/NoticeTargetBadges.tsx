import { useTranslations } from "next-intl";
import { getNoticeTargetLabels } from "@/entities/notice";

interface NoticeTargetBadgesProps {
  targetGrades: number[];
  targetTeamNames: string[];
  /** 선생님 전용 공지면 학년·팀 대신 "선생님 전용" 배지 하나만 보여 준다 */
  teacherOnly?: boolean;
}

export default function NoticeTargetBadges({
  targetGrades,
  targetTeamNames,
  teacherOnly = false,
}: NoticeTargetBadgesProps) {
  const t = useTranslations("notice.target");
  const labels = getNoticeTargetLabels(
    targetGrades,
    targetTeamNames,
    {
      grade: (grade) => t("grade", { grade }),
      all: t("all"),
      teacherOnly: t("teacherOnly"),
    },
    teacherOnly,
  );

  return (
    <div className="flex flex-wrap items-center gap-1">
      {labels.map((label) => (
        <span
          key={label}
          className="shrink-0 rounded-full border border-yellow-600 bg-yellow-50 px-2 py-0.5 text-[11px] font-medium text-yellow-700"
        >
          {label}
        </span>
      ))}
    </div>
  );
}
