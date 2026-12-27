import { NavItem } from "@repo/ui";

// labelKey 는 "nav" 네임스페이스의 번역 키다.
// 메뉴가 많아 보이지 않도록 섹션으로 묶고, 자주 쓰지 않는 메뉴는 하단 계정 영역(account)에 둔다.
export const ADMIN_NAV_ITEMS: NavItem[] = [
  { labelKey: "main", path: "/" },
  // 담당 팀이 있는 선생님에게만 보인다 (AdminNavbar 에서 거른다)
  { labelKey: "assignedProject", path: "/my-project" },
  { labelKey: "notice", path: "/notice" },
  { labelKey: "form", path: "/form", section: "evaluation" },
  { labelKey: "score", path: "/score", section: "evaluation" },
  { labelKey: "vote", path: "/vote", section: "evaluation" },
  { labelKey: "rank", path: "/rank", section: "evaluation" },
  { labelKey: "stats", path: "/stats", section: "manage" },
  { labelKey: "teachers", path: "/teachers", section: "manage" },
  // 댓글 관리는 통계(/stats/comments) 탭으로, 문의 관리는 문의(/inquiry/admin) 탭으로 옮겼다.
  { labelKey: "inquiry", path: "/inquiry", section: "account" },
];

export const CLIENT_NAV_ITEMS: NavItem[] = [
  { labelKey: "main", path: "/" },
  { labelKey: "myProject", path: "/my-project" },
  { labelKey: "notice", path: "/notice" },
  { labelKey: "form", path: "/form", section: "activity" },
  { labelKey: "retrospective", path: "/retrospective", section: "activity" },
  { labelKey: "vote", path: "/vote", section: "activity" },
  { labelKey: "rank", path: "/rank", section: "activity" },
  { labelKey: "assessment", path: "/assessment", section: "experience" },
  { labelKey: "thyn", path: "/thyn", section: "experience" },
  { labelKey: "mypage", path: "/mypage", section: "account" },
  { labelKey: "inquiry", path: "/inquiry", section: "account" },
];
