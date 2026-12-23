// 순위 선정(VOTE) 심사 기간 — EvaluationPeriodBar(입력)와 EvaluationPeriodBadge(조회)가 공유하는 유틸.
// 서버는 기간을 LocalDateTime(시간대 없음, 서버 시각)으로 다루므로 주고받는 문자열에 시간대를 붙이지 않는다.

export function formatKoreanDateTime(dateStr: string, timeStr: string) {
  const [year, month, day] = dateStr.split("-").map(Number);
  return `${year}년 ${month}월 ${day}일 ${timeStr}`;
}

// 날짜(YYYY-MM-DD) + 시각(HH:mm) 입력값을 시간대 없는 "YYYY-MM-DDTHH:mm:00"으로 만든다.
export function toLocalStartDate(dateStr: string, timeStr: string) {
  return `${dateStr}T${timeStr}:00`;
}

// "YYYY-MM-DDTHH:mm:ss" → "YYYY년 M월 D일 HH:mm". 시간대 없는 문자열은 로컬 시각으로 해석된다.
export function formatPeriodDateTime(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${hh}:${mm}`;
}
