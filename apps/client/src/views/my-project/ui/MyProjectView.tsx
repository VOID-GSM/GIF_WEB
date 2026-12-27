"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

import { useGetMyProject } from "@/entities/project";
import type { ClientRole } from "@/entities/signup";
import { COOKIE_KEYS } from "@/shared/constants";
import { getCookie } from "@/shared/utils";
import ProjectDetailView from "@/views/project-detail/ui/ProjectDetailView";
import ProjectListEmpty from "@/widgets/project-list/ui/ProjectListEmpty";

// 사이드바 "내 프로젝트" — 주소를 /my-project 로 유지한 채 내 프로젝트 상세를 보여준다.
// (/projects/{id} 로 이동시키면 사이드바에서 이 메뉴가 선택 표시되지 않는다)
export default function MyProjectView() {
  const t = useTranslations("project.list");
  const router = useRouter();
  const role = (getCookie(COOKIE_KEYS.CLIENT_ROLE) as ClientRole) ?? "MEMBER";
  const { data: myProjects, isPending, isError } = useGetMyProject();
  const myProjectId = myProjects?.[0]?.id;

  if (myProjectId !== undefined) {
    return <ProjectDetailView projectId={myProjectId} />;
  }

  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col items-center justify-center bg-background px-4 md:min-h-dvh">
      {isPending ? (
        <p className="py-20 text-center text-gray-500">{t("loading")}</p>
      ) : isError ? (
        <p className="py-20 text-center text-gray-500">{t("infoLoadError")}</p>
      ) : (
        <ProjectListEmpty
          role={role}
          onCreateProject={() => router.push("/projects/create")}
        />
      )}
    </div>
  );
}
