interface ProjectListHeaderProps {
  title: string;
  description?: string;
  // 지금 보이는 프로젝트 수 — 불러오기 전에는 생략한다.
  count?: number;
}

export default function ProjectListHeader({
  title,
  description,
  count,
}: ProjectListHeaderProps) {
  return (
    <header className="flex min-h-[40px] shrink-0 flex-col justify-center gap-1">
      <div className="flex items-baseline gap-2">
        <h1 className="text-[22px] font-bold tracking-[-0.5px] text-gray-900">
          {title}
        </h1>
        {count !== undefined && (
          <span className="text-[16px] font-semibold text-gray-400">
            {count.toLocaleString()}
          </span>
        )}
      </div>
      {description && (
        <p className="text-[14px] text-gray-500">{description}</p>
      )}
    </header>
  );
}
