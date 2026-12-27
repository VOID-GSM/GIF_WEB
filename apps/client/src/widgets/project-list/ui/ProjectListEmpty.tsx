"use client";

import { useTranslations } from "next-intl";

interface ProjectListEmptyProps {
  onCreateProject?: () => void;
}

// 소속 프로젝트가 없는 학생은 누구나 프로젝트를 만들 수 있다. 만든 사람이 팀장이 된다(POST /api/project).
export default function ProjectListEmpty({
  onCreateProject,
}: ProjectListEmptyProps) {
  const t = useTranslations("project.list");

  return (
    <div className="flex flex-col items-center justify-center gap-6 py-20 text-center">
      <p className="text-gray-500">{t.rich("empty", { br: () => <br /> })}</p>
      <button
        type="button"
        onClick={onCreateProject}
        className="flex items-center rounded-4xl bg-yellow-600 px-8 py-[10px] text-[16px] font-semibold cursor-pointer"
      >
        {t("create")}
      </button>
    </div>
  );
}
