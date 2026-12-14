import { Close } from "../..";

interface NameBadgeProps {
  // 학번 — 공개 응답처럼 학번이 없으면 이름만 표시한다.
  id?: number;
  name: string;
  isEditable: boolean;
  onRemove?: () => void;
  // 색상을 명시하지 않으면 기존 동작 유지 (editable=회색, 아니면 노란색)
  color?: "yellow" | "gray";
  // 프로필 이미지 — undefined 면 아바타 없이(기존 모양), null 이면 이름 첫 글자로 대신한다.
  avatar?: string | null;
}

export default function NameBadge({
  id,
  name,
  isEditable,
  onRemove,
  color,
  avatar,
}: NameBadgeProps) {
  const resolvedColor = color ?? (isEditable ? "gray" : "yellow");
  const hasAvatar = avatar !== undefined;
  const padding = hasAvatar
    ? "gap-2 pl-1 pr-4"
    : isEditable
      ? "px-4"
      : "px-[26.5px]";

  return (
    <div
      className={`flex items-center w-fit h-9 rounded-full
      ${resolvedColor === "gray" ? "bg-gray-200" : "bg-[#fff695] dark:bg-yellow-600/35"}
      ${padding}`}
    >
      {hasAvatar && (
        <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white text-xs font-semibold text-gray-500 ring-1 ring-black/5">
          {avatar ? (
            // 업로드 이미지·GitHub 아바타 등 출처가 다양해 next/image 대신 img 를 쓴다
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatar} alt="" className="h-full w-full object-cover" />
          ) : (
            name.charAt(0)
          )}
        </span>
      )}
      <span className="font-medium text-gray-900">
        {id === undefined ? name : `${id} ${name}`}
      </span>
      {isEditable && (
        <button
          type="button"
          className="text-gray-400 pl-[10px] cursor-pointer"
          onClick={onRemove}
        >
          <Close />
        </button>
      )}
    </div>
  );
}
