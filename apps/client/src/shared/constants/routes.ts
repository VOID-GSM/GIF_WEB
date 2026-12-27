// 비로그인·외부 사용자가 머무는 공개 프로젝트 목록
export const PUBLIC_HOME_PATH = "/projects";

// 로그인 없이 접근할 수 있는 경로 (하위 경로 포함)
const PUBLIC_PATH_PREFIXES = ["/signin", "/callback", "/intro"];

// 로그인 없이 접근할 수 있는 개별 경로 — 프로젝트 목록·상세만 공개한다.
// /projects/create, /projects/{id}/edit 은 로그인이 필요하다.
// /vote 는 비로그인이면 로그인 안내를 보여주므로 열어 둔다(외부 사용자도 투표한다).
const PUBLIC_PATH_PATTERNS = [
  /^\/projects\/?$/,
  /^\/projects\/\d+\/?$/,
  /^\/vote\/?$/,
];

export const matchesPathPrefix = (pathname: string, prefixes: string[]) =>
  prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

export const isPublicPath = (pathname: string) =>
  matchesPathPrefix(pathname, PUBLIC_PATH_PREFIXES) ||
  PUBLIC_PATH_PATTERNS.some((pattern) => pattern.test(pathname));

// 재학생 첫 로그인 약관 동의 페이지
export const STUDENT_TERMS_PATH = "/signup/terms";

// 외부 사용자 첫 가입(이름·휴대전화번호·약관 동의) 페이지
export const EXTERNAL_SIGNUP_PATH = "/signup/external";

// 외부 사용자(Google 로그인)가 공개 페이지 외에 추가로 쓸 수 있는 기능 — 역량검사·띤 꾸미기·마이페이지·다른 사용자 프로필·첫 가입
const EXTERNAL_PATH_PREFIXES = [
  "/assessment",
  "/thyn",
  "/mypage",
  "/users",
  EXTERNAL_SIGNUP_PATH,
];

// GitHub 연동은 재학생 전용이라 역량검사 하위라도 막는다.
const EXTERNAL_BLOCKED_PATH_PREFIXES = ["/assessment/github"];

// 팀 관리(내 프로젝트·양식·제출 등)는 재학생 전용이다.
export const isExternalAllowedPath = (pathname: string) =>
  isPublicPath(pathname) ||
  (matchesPathPrefix(pathname, EXTERNAL_PATH_PREFIXES) &&
    !matchesPathPrefix(pathname, EXTERNAL_BLOCKED_PATH_PREFIXES));
