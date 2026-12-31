const dateFormatter = new Intl.DateTimeFormat("ko-KR", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Seoul",
});

// 서버는 UTC 시각을 준다. 시간대 표시(Z, ±HH:mm)가 빠져 있어도 UTC로 읽어 KST로 바꾼다.
export function formatReportDate(value: string) {
  const hasTimezone = /(Z|[+-]\d{2}:?\d{2})$/.test(value);
  const date = new Date(hasTimezone ? value : `${value}Z`);
  return Number.isNaN(date.getTime()) ? "" : dateFormatter.format(date);
}
