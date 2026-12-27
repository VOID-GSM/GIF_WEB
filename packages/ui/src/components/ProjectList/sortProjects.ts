export const PROJECT_SORT_OPTIONS = ["name", "likes", "comments", "views"] as const;
export type ProjectSort = (typeof PROJECT_SORT_OPTIONS)[number];

interface SortableProject {
  name: string;
  likeCount?: number;
  commentCount?: number;
  viewCount?: number;
}

const COUNT_KEY: Record<Exclude<ProjectSort, "name">, keyof SortableProject> = {
  likes: "likeCount",
  comments: "commentCount",
  views: "viewCount",
};

// 한국어 정렬 규칙으로 비교해 가나다(초성) 순이 되게 한다. 숫자는 자연수 순서(2 < 10)로 비교한다.
const nameCollator = new Intl.Collator("ko", { numeric: true, sensitivity: "base" });

export function compareProjectName(a: SortableProject, b: SortableProject) {
  return nameCollator.compare(a.name.trim(), b.name.trim());
}

// 이름순은 가나다순, 나머지는 수가 많은 순이고 같으면 이름순으로 정렬한다. 원본 배열은 바꾸지 않는다.
export function sortProjects<T extends SortableProject>(
  projects: readonly T[],
  sort: ProjectSort,
): T[] {
  if (sort === "name") return [...projects].sort(compareProjectName);

  const key = COUNT_KEY[sort];
  return [...projects].sort(
    (a, b) =>
      ((b[key] as number | undefined) ?? 0) -
        ((a[key] as number | undefined) ?? 0) || compareProjectName(a, b),
  );
}
