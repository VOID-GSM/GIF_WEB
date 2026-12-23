import { NavItem } from "@repo/ui";

// labelKey 는 "nav" 네임스페이스의 번역 키다.
export const ADMIN_NAV_ITEMS: NavItem[] = [
  { labelKey: "main", path: "/" },
  { labelKey: "notice", path: "/notice" },
  { labelKey: "form", path: "/form" },
  { labelKey: "rank", path: "/rank" },
  { labelKey: "vote", path: "/vote" },
  { labelKey: "score", path: "/score" },
  { labelKey: "stats", path: "/stats" },
  { labelKey: "teachers", path: "/teachers" },
  // 댓글 관리는 통계(/stats/comments) 탭으로, 문의 관리는 문의(/inquiry/admin) 탭으로 옮겼다.
  { labelKey: "inquiry", path: "/inquiry" },
];

export const CLIENT_NAV_ITEMS: NavItem[] = [
  { labelKey: "main", path: "/" },
  { labelKey: "notice", path: "/notice" },
  { labelKey: "form", path: "/form" },
  { labelKey: "rank", path: "/rank" },
  { labelKey: "vote", path: "/vote" },
  { labelKey: "retrospective", path: "/retrospective" },
  { labelKey: "inquiry", path: "/inquiry" },
  { labelKey: "assessment", path: "/assessment" },
  { labelKey: "thyn", path: "/thyn" },
  { labelKey: "mypage", path: "/mypage" },
];
