/**
 * 공지 대상(targetGrades·targetTeamNames)을 배지에 표시할 라벨 목록으로 변환한다.
 * - 선생님 전용 공지(teacherOnly)는 학년·팀 대상이 없으므로 "선생님 전용" 라벨 하나만 돌려준다.
 * - 학년·팀 지정이 모두 없으면 전체 공지로 간주한다.
 */
export function getNoticeTargetLabels(
  targetGrades: number[] = [],
  targetTeamNames: string[] = [],
  labels: {
    grade: (grade: number) => string;
    all: string;
    teacherOnly: string;
  },
  teacherOnly = false,
): string[] {
  if (teacherOnly) return [labels.teacherOnly];

  const gradeLabels = [...targetGrades]
    .sort((a, b) => a - b)
    .map(labels.grade);
  const result = [...gradeLabels, ...targetTeamNames];

  return result.length > 0 ? result : [labels.all];
}
