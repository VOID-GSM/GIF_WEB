// 서버 LocalDateTime 문자열("2026-12-28T14:03:21")을 "12월 28일 14:03"으로 보여준다.
export function formatVotedAt(votedAt: string) {
  const date = new Date(votedAt);
  if (Number.isNaN(date.getTime())) return votedAt;
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${date.getMonth() + 1}월 ${date.getDate()}일 ${hh}:${mm}`;
}
