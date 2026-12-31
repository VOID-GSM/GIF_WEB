// 서버는 투표 기간을 KST LocalDateTime(yyyy-MM-ddTHH:mm:ss, 시간대 없음)으로 준다.
// 브라우저 시간대에 휘둘리지 않도록 문자열을 그대로 쪼개 보여주고, 비교할 때만 +09:00을 붙인다.

const KST_OFFSET = "+09:00";

export interface PeriodParts {
  month: number;
  day: number;
  time: string;
}

export function toPeriodParts(value: string | null): PeriodParts | null {
  const match = value?.match(/^\d{4}-(\d{2})-(\d{2})T(\d{2}:\d{2})/);
  if (!match) return null;
  return { month: Number(match[1]), day: Number(match[2]), time: match[3]! };
}

export function parseKstDateTime(value: string | null): number | null {
  if (!value) return null;
  const time = Date.parse(`${value.slice(0, 19)}${KST_OFFSET}`);
  return Number.isNaN(time) ? null : time;
}

// 서버는 인기상 결과가 공지되면 기간 안이어도 인기상을 닫고, 투표할 상이 없으면 isOpen=false를 준다.
// 투표 시작 전에 공지됐으면 endAt은 원래 기간 그대로라 getVotePhase가 upcoming을 주므로, 시작 시각이 지났는지로 가린다.
export function hasVoteStarted(startAt: string | null, now = Date.now()): boolean {
  const start = parseKstDateTime(startAt);
  return start !== null && now >= start;
}

export type VotePhase = "unscheduled" | "upcoming" | "open" | "ended";

export function getVotePhase(
  startAt: string | null,
  endAt: string | null,
  isOpen: boolean,
  now = Date.now(),
): VotePhase {
  if (isOpen) return "open";
  const start = parseKstDateTime(startAt);
  const end = parseKstDateTime(endAt);
  if (start === null || end === null) return "unscheduled";
  // isOpen이 false면 아직 열리지 않았거나 끝난 것이다. 시계 차이로 시작 전 투표가 마감으로 보이지 않게 end와 비교한다.
  if (now >= end) return "ended";
  return "upcoming";
}
