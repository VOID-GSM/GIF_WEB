const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const QUOTE = `['"‘’“”「」『』]`;

// AI 요약은 대부분 "프로젝트 'OOO'는 …"으로 시작한다. 카드에 프로젝트명이 이미 있으니 이 앞부분을 뗀다.
// 프로젝트명과 정확히 같지 않아도 "프로젝트 '…'은/는" 꼴이면 뗀다.
export function trimSummaryPrefix(
  summary: string,
  projectName: string,
): string {
  const name = escapeRegExp(projectName.trim());
  const patterns = [
    new RegExp(
      `^\\s*(?:프로젝트\\s*)?${QUOTE}?\\s*${name}\\s*${QUOTE}?\\s*(?:은|는|이란|란)\\s*,?\\s*`,
    ),
    new RegExp(
      `^\\s*프로젝트\\s*${QUOTE}[^'"‘’“”「」『』]+${QUOTE}\\s*(?:은|는|이란|란)\\s*,?\\s*`,
    ),
  ];

  for (const pattern of patterns) {
    const trimmed = summary.replace(pattern, "");
    if (trimmed !== summary) return trimmed.trim() || summary;
  }
  return summary;
}
