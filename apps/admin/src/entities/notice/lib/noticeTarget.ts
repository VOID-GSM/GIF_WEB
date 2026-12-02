/**
 * 공지 대상(targetGrades·targetTeamNames)을 배지에 표시할 라벨 목록으로 변환한다.
 * 선생님 전용 공지는 학년·팀 지정이 없으므로 "전체"가 아니라 "선생님 전용"으로 표시한다.
 * 그 외에 학년·팀 지정이 모두 없으면 전체 공지로 간주한다.
 */
export function getNoticeTargetLabels(
  targetGrades: number[] = [],
  targetTeamNames: string[] = [],
  teacherOnly = false,
): string[] {
  if (teacherOnly) return ["선생님 전용"];

  const gradeLabels = [...targetGrades]
    .sort((a, b) => a - b)
    .map((grade) => `${grade}학년`);
  const labels = [...gradeLabels, ...targetTeamNames];

  return labels.length > 0 ? labels : ["전체"];
}
