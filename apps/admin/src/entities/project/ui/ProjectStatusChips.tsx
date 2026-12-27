interface ProjectStatusChipsProps {
  submitted?: boolean;
  scored?: boolean;
}

// 제출·채점 여부 칩 — 상태를 모를 때(undefined)는 그리지 않는다.
export default function ProjectStatusChips({
  submitted,
  scored,
}: ProjectStatusChipsProps) {
  const chips = [
    submitted !== undefined && {
      key: "submitted",
      label: submitted ? "제출" : "미제출",
      done: submitted,
    },
    scored !== undefined && {
      key: "scored",
      label: scored ? "채점" : "미채점",
      done: scored,
    },
  ].filter((chip) => chip !== false);

  if (chips.length === 0) return null;

  return (
    <div className="flex shrink-0 items-center gap-1">
      {chips.map((chip) => (
        <span
          key={chip.key}
          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
            chip.done ? "bg-yellow-100 text-yellow-900 dark:text-yellow-300" : "bg-gray-100 text-gray-500"
          }`}
        >
          {chip.label}
        </span>
      ))}
    </div>
  );
}
