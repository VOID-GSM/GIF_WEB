"use client";

import { Navbar, ADMIN_NAV_ITEMS } from "@repo/ui";

import { useGetMyInfo } from "@/entities/mypage";

export default function AdminNavbar() {
  const { data: myInfo } = useGetMyInfo();
  // 선생님 관리는 아이디어페스티벌 담당(MASTER)만 사이드바에서 볼 수 있다.
  // 댓글 관리·문의 관리는 각각 통계·문의 페이지의 탭에서 권한을 확인한다.
  const isMaster = myInfo?.adminRole === "MASTER";
  // 담당 프로젝트는 담당 팀이 정해진 선생님만 볼 수 있다.
  const hasAssignedTeam = Boolean(myInfo?.adminTeam);

  const navItems = ADMIN_NAV_ITEMS.filter((item) => {
    if (item.path === "/teachers") return isMaster;
    if (item.path === "/my-project") return hasAssignedTeam;
    return true;
  });

  return <Navbar navItems={navItems} />;
}
