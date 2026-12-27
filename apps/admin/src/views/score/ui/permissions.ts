type MyInfo = { adminRole: string | null } | undefined;

// 득표 집계·투표 현황은 아이디어 페스티벌 담당(MASTER)만 본다.
// 서버는 역할(adminRole)이 있는 관리자 모두에게 열어 두었으므로 화면에서 좁힌다.
export const canViewScoreResults = (myInfo: MyInfo) =>
  myInfo?.adminRole === "MASTER";
