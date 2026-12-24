export interface NavItem {
  // "nav" 네임스페이스의 번역 키
  labelKey: string;
  path: string;
}

export interface NavbarProps {
  navItems: NavItem[];
  // 비로그인 상태 — 알림·푸시를 끄고 로그아웃 대신 로그인 버튼을 노출한다.
  isGuest?: boolean;
  // 알림 벨·푸시 구독 사용 여부 (기본 true). 받을 알림이 없는 외부 사용자는 끈다.
  showNotifications?: boolean;
  // 로고를 눌렀을 때 이동할 경로 (기본 "/")
  homePath?: string;
  // 언어 전환(JP/KR) 버튼 노출 여부
  showLanguageToggle?: boolean;
}

export interface SidebarProps {
  navItems: NavItem[];
  isOpen: boolean;
  onClose: () => void;
  isGuest?: boolean;
  showNotifications?: boolean;
  homePath?: string;
  showLanguageToggle?: boolean;
}
