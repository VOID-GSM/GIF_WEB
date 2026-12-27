"use client";

import { useGetMyInfo } from "@/entities/mypage";
import { useGetFilteredProjects } from "@/entities/project";
import ProjectDetailView from "@/views/project-detail/ui/ProjectDetailView";

// 사이드바 "담당 프로젝트" — 주소를 /my-project 로 유지한 채 담당 팀 프로젝트 상세를 보여준다.
export default function MyProjectView() {
  const { data: myInfo, isPending: isInfoPending } = useGetMyInfo();
  const adminTeam = myInfo?.adminTeam;
  const {
    data: projects,
    isPending: isProjectsPending,
    isError,
  } = useGetFilteredProjects("all", Boolean(adminTeam));
  const project = adminTeam
    ? projects?.find((item) => item.teamName === adminTeam)
    : undefined;

  if (project) return <ProjectDetailView projectId={project.id} />;

  const isLoading = isInfoPending || (Boolean(adminTeam) && isProjectsPending);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4">
      <p className="text-[14px] text-gray-500">
        {isLoading
          ? "불러오는 중..."
          : isError
            ? "프로젝트를 불러오지 못했습니다."
            : "담당 팀 프로젝트가 아직 없습니다."}
      </p>
    </div>
  );
}
