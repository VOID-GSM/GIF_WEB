"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

import { Chevron } from "@repo/ui";

import { useGetMe } from "@/entities/auth";
import { useGetProject } from "@/entities/project";

import ProjectEditForm from "@/widgets/project-detail/ui/ProjectEditForm";

interface ProjectEditViewProps {
  projectId: number;
}

// 수정 페이지 — 상세 페이지와 같은 폭·여백, 완료 시 상세로 복귀
export default function ProjectEditView({ projectId }: ProjectEditViewProps) {
  const t = useTranslations("project.detail");
  const tForm = useTranslations("project.form");
  const router = useRouter();

  const { data: project, isPending, isError } = useGetProject(projectId);
  // me가 로드된 후에만 폼을 렌더 — 오너가 팀원 목록 초기값에 섞이지 않도록 (캐시되어 하위에서 즉시 사용)
  const { data: me, isPending: isMePending } = useGetMe();

  if (isPending || isMePending || isError || !project || !me) {
    return (
      <div className="flex min-h-[calc(100dvh-3.5rem)] md:min-h-dvh items-center justify-center bg-background px-4">
        <p className="text-[14px] text-gray-600">
          {isError ? t("loadError") : t("loading")}
        </p>
      </div>
    );
  }

  const detailPath = `/projects/${projectId}`;

  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] justify-center bg-background px-4 pt-2 pb-16 md:min-h-dvh md:pt-16 min-[900px]:px-10 min-[900px]:pt-10">
      <div className="flex w-full min-w-0 max-w-[960px] flex-col">
        <button
          type="button"
          onClick={() => router.push(detailPath)}
          className="-ml-2 mb-6 flex w-fit cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-[14px] font-medium text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800"
        >
          <Chevron direction="left" className="h-4 w-4" aria-hidden="true" />
          {t("back")}
        </button>

        <h1 className="mb-10 text-[26px] leading-tight font-bold tracking-[-0.6px] text-gray-900">
          {tForm("editTitle")}
        </h1>

        <ProjectEditForm
          project={project}
          onDone={() => router.push(detailPath)}
          onCancel={() => router.push(detailPath)}
        />
      </div>
    </div>
  );
}
