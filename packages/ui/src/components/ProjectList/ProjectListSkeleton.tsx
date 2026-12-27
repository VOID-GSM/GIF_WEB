import type { ProjectViewMode } from "./useStoredViewMode";

export const PROJECT_GRID_CLASS =
  "grid w-full grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(210px,1fr))] sm:gap-5";

export const PROJECT_LIST_CLASS =
  "-mx-3 flex flex-col gap-1 sm:-mx-4";

// 프로젝트 목록 로딩 자리 표시
export default function ProjectListSkeleton({
  viewMode,
  count = 8,
}: {
  viewMode: ProjectViewMode;
  count?: number;
}) {
  const items = Array.from({ length: count }, (_, index) => index);

  if (viewMode === "list") {
    return (
      <div className={PROJECT_LIST_CLASS} aria-busy="true">
        {items.map((index) => (
          <div key={index} className="flex gap-4 p-3 sm:p-4">
            <div className="h-16 w-16 shrink-0 animate-pulse rounded-[14px] bg-gray-100 sm:h-[72px] sm:w-[72px]" />
            <div className="flex flex-1 flex-col justify-center gap-2">
              <div className="h-4 w-1/3 animate-pulse rounded bg-gray-100" />
              <div className="h-3 w-4/5 animate-pulse rounded bg-gray-100" />
              <div className="h-3 w-1/4 animate-pulse rounded bg-gray-100" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={PROJECT_GRID_CLASS} aria-busy="true">
      {items.map((index) => (
        <div
          key={index}
          className="flex aspect-square flex-col overflow-hidden rounded-[16px] border border-gray-200 bg-white"
        >
          <div className="min-h-0 w-full flex-1 animate-pulse bg-gray-100" />
          <div className="flex shrink-0 flex-col gap-2 px-4 py-3">
            <div className="h-4 w-2/3 animate-pulse rounded bg-gray-100" />
            <div className="h-3 w-1/3 animate-pulse rounded bg-gray-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
