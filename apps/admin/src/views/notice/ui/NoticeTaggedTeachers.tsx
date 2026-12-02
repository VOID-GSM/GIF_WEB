import type { NoticeTeacher } from "@/entities/notice";

const ALL_TEACHERS_LABEL = "선생님 전체";

interface NoticeTaggedTeachersProps {
  teachers?: NoticeTeacher[];
  // 선생님 전체 태그 — 이때 teachers는 비어 있다.
  isAll?: boolean;
  // compact: 목록 카드용 — 첫 선생님만 보이고 나머지는 "외 n명"으로 줄인다.
  variant?: "compact" | "full";
}

// 태그된 선생님은 공지 대상(노란 배지)과 구분되도록 회색 @이름으로 표시한다.
export default function NoticeTaggedTeachers({
  teachers = [],
  isAll = false,
  variant = "full",
}: NoticeTaggedTeachersProps) {
  if (!isAll && teachers.length === 0) return null;

  if (variant === "compact") {
    if (isAll) {
      return (
        <span className="shrink-0 text-[12px] font-medium text-gray-500">
          @{ALL_TEACHERS_LABEL}
        </span>
      );
    }
    const [first, ...rest] = teachers;
    return (
      <span
        title={teachers.map((teacher) => `@${teacher.name}`).join(" ")}
        className="shrink-0 truncate text-[12px] font-medium text-gray-500"
      >
        @{first.name}
        {rest.length > 0 && (
          <span className="text-gray-400"> 외 {rest.length}명</span>
        )}
      </span>
    );
  }

  const labels = isAll
    ? [{ key: "all", name: ALL_TEACHERS_LABEL }]
    : teachers.map((teacher) => ({ key: teacher.userId, name: teacher.name }));

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-[12px] text-gray-400">태그</span>
      {labels.map(({ key, name }) => (
        <span
          key={key}
          className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600"
        >
          @{name}
        </span>
      ))}
    </div>
  );
}
