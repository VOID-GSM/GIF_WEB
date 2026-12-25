"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

import { useGetMe } from "@/entities/auth";
import { useGetProject } from "@/entities/project";

import ProjectEditForm from "@/widgets/project-detail/ui/ProjectEditForm";

interface ProjectEditViewProps {
  projectId: number;
}

// 수정 페이지 — 생성 페이지와 동일한 폼 레이아웃, 완료 시 상세로 복귀
export default function ProjectEditView({ projectId }: ProjectEditViewProps) {
  const t = useTranslations("project.detail");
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

  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] md:min-h-dvh items-start justify-center bg-background px-4 py-8 sm:items-center">
      <ProjectEditForm
        project={project}
        onDone={() => router.push(`/projects/${projectId}`)}
      />
    </div>
  );
}
