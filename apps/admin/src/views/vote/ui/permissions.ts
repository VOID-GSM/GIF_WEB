type MyInfo = { adminRole: string | null } | undefined;

// 투표할 수 있는 선생님 역할 (VOID 계정·역할 없는 관리자는 투표할 수 없다)
const TEACHER_ROLES = ["MAJOR_TEACHER", "GENERAL_TEACHER", "MASTER"];

export const isTeacherVoter = (myInfo: MyInfo) =>
  !!myInfo?.adminRole && TEACHER_ROLES.includes(myInfo.adminRole);

// 결과 조회: 아이디어 페스티벌 담당(MASTER)
// 서버는 역할(adminRole)이 있는 관리자 모두에게 열어 두었으므로 화면에서 좁힌다.
export const canViewAwardResult = (myInfo: MyInfo) =>
  myInfo?.adminRole === "MASTER";

// 투표 설정: 아이디어 페스티벌 담당(MASTER)
export const canManageAwardSettings = (myInfo: MyInfo) =>
  myInfo?.adminRole === "MASTER";
